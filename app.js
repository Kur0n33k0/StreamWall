/**
 * ============================================================================
 * StreamWall — app.js
 * ----------------------------------------------------------------------------
 * Réimplémentation en JavaScript pur (sans framework, sans backend) du projet
 * "multitwitch" (https://github.com/bhamrick/multitwitch), qui permettait à
 * l'origine d'afficher plusieurs streams Twitch côte à côte sur une seule
 * page, avec un menu "Change Streams | Toggle Chat".
 *
 * Fonctionnalités de cette version :
 *   1. Affichage de N streams Twitch en simultané, via l'API officielle
 *      d'embed Twitch (https://embed.twitch.tv/embed/v1.js).
 *   2. Une chaîne ajoutée reste connue de l'application : elle apparaît dans
 *      la liste de la modale "Changer les streams" avec une case à cocher.
 *      Cocher l'affiche dans la grille, décocher la retire de la grille SANS
 *      l'oublier. Le bouton « × » à côté d'une chaîne l'oublie définitivement.
 *      L'ajout est validé (format du nom) avant d'être tenté, et le champ
 *      propose une auto-complétion (`<datalist>` natif) des chaînes déjà
 *      connues de ce navigateur au fil de la saisie (voir
 *      `renderKnownChannelsDatalist()`).
 *   3. Mode "Réorganiser" (lien "Réorganiser le mur" de la fenêtre "+", et
 *      "Terminer" dans le menu pour en sortir) : affiche/masque l'en-tête de
 *      chaque lecteur (poignée de glisser-déposer + nom + boutons "mettre en
 *      avant"/« × ») et les poignées de redimensionnement. En dehors de ce
 *      mode, seules les vidéos sont visibles, pour un visionnage sans
 *      distraction. Le bouton "+" du menu, TOUJOURS affiché (mode Réorganiser
 *      ou non), ouvre la fenêtre "Changer les streams" : il n'y a plus de
 *      tuile "+" dans la zone des lecteurs.
 *   4. Réorganisation des lecteurs par glisser-déposer (drag and drop natif
 *      HTML5, sans librairie tierce, démarrable depuis n'importe quel point
 *      de la tuile), ou au clavier (les 4 flèches sur l'en-tête d'un lecteur
 *      en mode "Réorganiser" — haut/gauche pour avancer, bas/droite pour
 *      reculer dans l'ordre d'affichage).
 *   5. Mise en avant de streams (bouton étoile dans l'en-tête, mode
 *      "Réorganiser") : jusqu'à deux streams occupent chacun, par défaut,
 *      EXACTEMENT un quart de la zone vidéo, en haut (le premier à gauche, le
 *      second à sa droite), et tous les autres streams se redisposent
 *      automatiquement autour (voir `getDefaultPins` et `solveLayout`).
 *   6. Bascule de thème sombre/clair (bouton en haut de l'aide),
 *      sombre par défaut.
 *   7. Disposition des lecteurs calculée DYNAMIQUEMENT en JavaScript, sous
 *      forme d'un pavage de cellules (voir l'en-tête de la section 5) : les
 *      tuiles occupent TOUJOURS 100% de l'espace disponible, quel que soit
 *      leur nombre, sans jamais provoquer de défilement.
 *   8. Panneau de chat Twitch, avec sélection de la chaîne à afficher et
 *      bouton pour l'afficher/masquer. Par défaut, un chat n'est chargé que
 *      lorsque le panneau est ouvert : le fermer le décharge, pour ne pas
 *      laisser tourner une connexion de plus à côté des vidéos. La case
 *      "Garder chargé" fait exception, chaîne par chaîne : un chat coché garde
 *      sa propre iframe, masquée (et non détruite) quand une autre chaîne est
 *      affichée ou que le panneau est fermé, et la retrouve telle quelle ; un
 *      chat non coché est rechargé à chaque fois (voir `renderChatOnly()`). L'iframe
 *      pointe directement vers
 *      twitch.tv (voir `buildChatEmbedUrl()`), avec SES PROPRES cookies de
 *      session : se connecter à Twitch n'importe où dans ce navigateur
 *      (y compris via le lien "Se connecter" du chat lui-même) suffit à
 *      connecter le chat automatiquement — inutile d'implémenter un flux
 *      OAuth applicatif ou un bouton dédié dans StreamWall.
 *   9. Le menu est affiché en haut à droite de la page (cf. index.html +
 *      style.css).
 *  10. Dispositions (section 11) : le mur affiché peut être enregistré sous
 *      un nom — toujours la FORME de ses tuiles (leur nombre, les streams mis
 *      en avant, la taille ajustée à la main de chacune) et, si on le
 *      souhaite, SES STREAMS. Un clic la rétablit : avec ses streams, ce sont
 *      eux qui s'affichent ; en forme seule, les streams affichés sont répartis
 *      sur ses tuiles (le principal dans la principale). Tout se passe dans la
 *      fenêtre du bouton "+", sous la liste des chaînes, avec des dispositions
 *      conseillées, la disposition affichée ("modifiée" → "Mettre à jour"), et
 *      un lien de partage pour chacune.
 *      Remplace les anciennes "dispositions favorites" et "modèles de
 *      disposition", convertis au chargement.
 *  11. Redimensionnement manuel (mode "Réorganiser" uniquement) : chaque tuile
 *      a une poignée dans CHACUN de ses quatre angles ; tirer l'une d'elles
 *      (souris, doigt, ou flèches du clavier) agrandit ou réduit la tuile en
 *      largeur et en hauteur, le coin opposé restant fixe, et TOUTES
 *      les autres se réorganisent autour d'elle en gardant une taille à peu
 *      près égale, en remplissant toujours 100% de l'espace (voir l'en-tête
 *      de la section 5). Les tailles sont mémorisées (localStorage) par
 *      combinaison "nombre de favoris + nombre de streams" ; le bouton
 *      "Réinitialiser la vue" les remet par défaut.
 *  12. Fenêtre d'aide (bouton « i » du menu) : texte et captures d'écran
 *      statiques écrits dans index.html (#help-overlay), en deux versions
 *      (française et anglaise) ; ce fichier n'en gère que l'ouverture/
 *      fermeture, le focus clavier et le sommaire (voir la section 14).
 *  13. Deux langues, français et anglais : tous les textes de l'interface
 *      passent par i18n.js (dictionnaires + moteur, chargé avant ce fichier) ;
 *      le bouton "EN / FR" de l'aide change la langue, qui est mémorisée et
 *      peut aussi venir de l'adresse (`?lang=en`). Voir la section 15.
 *  14. Transfert de la configuration (section 12) : en bas de la fenêtre
 *      "Changer les streams", toute la configuration (chaînes, dispositions,
 *      tailles, réglages, thème, langue) s'exporte en lien ou en fichier, et
 *      s'importe dans un autre navigateur — en remplaçant la sienne ou en y
 *      ajoutant ce qui manque.
 *  15. Boutons de chaque tuile (section 6), disposition appliquée ou non : au
 *      survol de son coin (hors mode Réorganiser), "Recharger" relance son
 *      seul lecteur (`reloadPlayer()`) et la couronne "Mettre en principal"
 *      échange ce stream avec le principal, sans changer la disposition
 *      (`promoteToMain()`) : le stream promu prend le son, l'ancien principal
 *      est coupé ; la tuile principale porte une couronne pleine. En mode
 *      Réorganiser, les mêmes boutons sont dans la barre de la tuile.
 *  16. Badge "LIVE" / "HORS LIGNE" de chaque chaîne dans la liste de la
 *      fenêtre "Changer les streams" (section 10) : le statut "en direct" est
 *      demandé au CDN d'images de Twitch, sans clé ni backend
 *      (`fetchChannelLiveStatus()`). La liste est triée : chaînes en direct
 *      d'abord, puis ordre alphabétique (`getModalChannelsOrder()`).
 *  17. Le mur suit les lives tout seul (section 10) : la case "Enlever les
 *      streams hors ligne", sous la liste des chaînes, retire du mur un stream
 *      dont le lecteur Twitch annonce la fin du live (il reste dans la liste),
 *      sans aucune requête ; le bouton aux deux flèches d'une chaîne ("Ajout
 *      automatique") l'ajoute au mur dès qu'elle passe en direct (même
 *      vérification que les badges, poursuivie fenêtre fermée pour ces seules
 *      chaînes). Voir `applyLiveRules()`.
 *
 * Aucune dépendance externe autre que le SDK officiel Twitch.
 * ============================================================================
 */

(function () {
  "use strict";

  /**
   * Moteur de traduction (i18n.js, chargé avant ce fichier). `t("clé", { ... })`
   * renvoie le texte de la langue courante ; voir la section 15 pour ce que ce
   * fichier fait au changement de langue.
   */
  const i18n = window.StreamWallI18n;
  const t = i18n.t;

  /* ==========================================================================
   * 1. CONFIGURATION & ÉTAT GLOBAL
   * ========================================================================== */

  /** Clés utilisées pour la persistance en localStorage. */
  const STORAGE_KEY_ENTRIES = "streamwall:entries";
  const STORAGE_KEY_CHAT_VISIBLE = "streamwall:chatVisible";
  const STORAGE_KEY_CHAT_CHANNEL = "streamwall:chatChannel";
  /** Chaînes dont le chat reste chargé en arrière-plan (case "Garder chargé"). */
  const STORAGE_KEY_KEPT_CHATS = "streamwall:keptChats";
  /** Le chat suit-il le stream principal (bouton "Synchroniser les chats") ? */
  const STORAGE_KEY_CHAT_SYNC = "streamwall:chatFollowsMain";
  const STORAGE_KEY_REORDER_MODE = "streamwall:reorderMode";
  /** Case "Enlever les streams hors ligne" et chaînes en "ajout automatique"
   *  (bouton aux deux flèches) — voir `applyLiveRules()`, section 10. */
  const STORAGE_KEY_REMOVE_OFFLINE = "streamwall:removeOffline";
  const STORAGE_KEY_AUTO_ADD = "streamwall:autoAddChannels";
  const STORAGE_KEY_THEME = "streamwall:theme";
  const STORAGE_KEY_FEATURED = "streamwall:featuredChannel";
  /** Dispositions ajustées à la main (épingles par emplacement) — voir section 5. */
  const STORAGE_KEY_LAYOUTS = "streamwall:layouts";
  /** Dispositions enregistrées et disposition appliquée en dernier — voir la
   *  section 11. */
  const STORAGE_KEY_SAVED_LAYOUTS = "streamwall:savedLayouts";
  const STORAGE_KEY_ACTIVE_LAYOUT = "streamwall:activeLayout";
  /** Clés des versions précédentes (dispositions favorites, modèles de
   *  disposition et modèle appliqué) : relues une seule fois pour être
   *  converties en dispositions, puis effacées (voir `migrateLegacyLayouts()`). */
  const LEGACY_STORAGE_KEY_PRESETS = "streamwall:presets";
  const LEGACY_STORAGE_KEY_TEMPLATES = "streamwall:templates";
  const LEGACY_STORAGE_KEY_ACTIVE_TEMPLATE = "streamwall:activeTemplate";

  /** Écart (en pixels) entre les tuiles. Uniquement utilisé par le calcul de
   *  disposition en JavaScript (section 5) : la zone vidéo n'est plus une
   *  grille CSS, donc plus aucune propriété `gap` à garder en phase. C'est
   *  aussi l'épaisseur de la poignée de redimensionnement placée dans
   *  chaque écart. */
  const GRID_GAP = 4;

  /** Ratio largeur/hauteur cible pour chaque tuile (format vidéo standard). */
  const TILE_ASPECT_RATIO = 16 / 9;

  /** Taille (en pixels) sous laquelle Twitch met en pause un lecteur démarré
   *  automatiquement (voir "Lecture continue", section 6). */
  const TWITCH_MIN_WIDTH = 300;
  const TWITCH_MIN_HEIGHT = 150;

  /** Bandes réservées AUTOUR de la vidéo pour que rien ne la recouvre (voir
   *  `updateVideoInsets()`). À garder en phase avec les variables
   *  `--card-*` de style.css. */
  const CARD_TOOLS_SIZE = 36;
  const CARD_HEADER_SIZE = 34;
  const CARD_GRIP_SIZE = 20;

  /** Durée (ms) sans mouvement de souris après laquelle les boutons du coin d'une
   *  tuile s'effacent (voir `attachToolsVisibility()`). */
  const CARD_TOOLS_IDLE_DELAY = 2000;

  /** Nombre maximum de streams pouvant être mis en avant simultanément —
   *  voir `toggleFeaturedChannel()` (section 6) et `getDefaultPins()`
   *  (section 5). */
  const MAX_FEATURED_CHANNELS = 2;

  /** Part de la largeur donnée au stream mis en avant quand UN SEUL autre
   *  stream l'accompagne (disposition par défaut, voir
   *  `getDefaultPins()`). Le quart supérieur gauche habituel n'y est pas
   *  applicable : il laisserait du vide autour de l'unique autre tuile. */
  const FEATURED_SOLO_RATIO = 0.6;

  /** Avec 3 streams, le principal est à gauche et les deux autres l'un sous
   *  l'autre à droite, si la zone est au moins dans ce rapport largeur/hauteur
   *  (voir `getMainLeftPin()`). Dans une zone plus carrée, le principal est plus
   *  grand en haut. */
  const MAIN_LEFT_MIN_RATIO = 4 / 3;

  /** Taille minimale (en pixels) que TOUTES les tuiles gardent lors d'un
   *  redimensionnement manuel : on refuse d'agrandir une tuile au point de
   *  réduire une autre en dessous (voir `isValidSlotCell()`), de sorte
   *  qu'aucune ne devienne illisible. La hauteur suit le format 16:9 de la
   *  largeur. */
  const MIN_TILE_WIDTH = 120;
  const MIN_TILE_HEIGHT = 68;

  /** Distance (en pixels) sous laquelle le coin qu'on tire s'"aimante" au
   *  bord de la zone : pour atteindre facilement toute la largeur ou toute
   *  la hauteur (voir `getCellForCorner()`). */
  const RESIZE_SNAP_DISTANCE = 14;

  /** Fraction de la zone dont une flèche du clavier déplace le coin d'une
   *  tuile dont la poignée a le focus (multipliée par 5 avec Maj). */
  const RESIZE_KEYBOARD_STEP = 0.02;

  /** Nombre maximum de dispositions manuelles conservées en localStorage
   *  (une par combinaison "nombre de favoris + nombre de streams") : les
   *  plus anciennes sont évincées au-delà. */
  const MAX_STORED_LAYOUTS = 20;

  /** Nombre maximal de tuiles d'une disposition enregistrée : une borne de
   *  sécurité pour un stockage modifié à la main ou une configuration importée
   *  (voir `sanitizeLayout()`, section 11). */
  const MAX_LAYOUT_SLOTS = 50;

  /**
   * État de l'application, gardé en mémoire dans ce module.
   *
   * - entries     : tableau ordonné de TOUTES les chaînes déjà ajoutées, sous
   *                 la forme `{ name: string, visible: boolean }`.
   * - players     : Map<channel, Twitch.Player> des instances de lecteurs
   *                 actifs, pour pouvoir les détruire proprement.
   * - chatVisible : booléen, le panneau de chat est-il affiché ?
   * - chatChannel : nom de la chaîne actuellement affichée dans le chat.
   * - keptChats   : chaînes dont le chat reste chargé en arrière-plan même
   *                 quand une autre chaîne est affichée ou que le panneau
   *                 est fermé (case "Garder chargé", voir `renderChatOnly()`).
   * - chatSync    : booléen, le chat affiché suit-il le stream principal
   *                 (voir `syncChatToMain()`) ? Actif par défaut.
   * - removeOffline : booléen, case "Enlever les streams hors ligne" : un
   *                 stream dont le lecteur annonce qu'il n'est plus en direct
   *                 est retiré du mur (il reste dans la liste). Inactive par
   *                 défaut.
   * - autoAddChannels : chaînes en "ajout automatique" (bouton aux deux
   *                 flèches de leur ligne) : elles sont ajoutées au mur dès
   *                 qu'elles passent en direct. Voir `applyLiveRules()`.
   * - reorderMode : booléen, le mode "Réorganiser" est-il actif ? (affiche
   *                 les en-têtes de lecteurs et les poignées de
   *                 redimensionnement)
   * - theme       : "dark" ou "light".
   * - headerAutoHide : booléen, l'en-tête est-il masqué automatiquement (il ne
   *                 réapparaît qu'au survol du haut de l'écran, voir
   *                 `applyHeaderAutoHide()`, section 9) ? Volontairement NON
   *                 mémorisé : à chaque chargement, l'en-tête est affiché.
   * - dragSourceChannel : mémorise la carte en cours de déplacement pendant
   *                       un drag and drop.
   * - featuredChannels : tableau ORDONNÉ des chaînes actuellement mises en
   *                 avant, DEUX au maximum (voir `MAX_FEATURED_CHANNELS`
   *                 et `isFeatureSplitActive()`, section 3). L'ordre
   *                 importe : la première occupe le quart supérieur
   *                 gauche (et démarre avec le son, voir
   *                 `mountPlayer()`), la seconde (s'il y en a une)
   *                 le quart supérieur droit, juste à côté.
   * - layouts     : dispositions enregistrées, sous la forme
   *                 `{ id, name, slots, featured, pins, channels }[]` (voir
   *                 l'en-tête de la section 11) : la FORME des tuiles
   *                 (nombre, streams mis en avant, tailles ajustées) et, ou
   *                 non (`channels: null`), les streams.
   * - activeLayout : la disposition appliquée en dernier, `{ id, shapeOnly }`
   *                 (`shapeOnly` : appliquée en forme seule), ou `null`. Elle
   *                 n'est signalée comme "affichée" que tant que l'écran a sa
   *                 forme (voir `getActiveLayout()`).
   */
  const state = {
    entries: [],
    players: new Map(),
    chatVisible: false,
    chatChannel: null,
    keptChats: [],
    chatSync: true,
    removeOffline: false,
    autoAddChannels: [],
    reorderMode: false,
    theme: "dark",
    headerAutoHide: false,
    dragSourceChannel: null,
    featuredChannels: [],
    layouts: [],
    activeLayout: null,
  };

  /* ==========================================================================
   * 2. RÉFÉRENCES AUX ÉLÉMENTS DU DOM
   * ========================================================================== */

  const el = {
    playersGrid: document.getElementById("players-grid"),
    chatPanel: document.getElementById("chat-panel"),
    chatSelect: document.getElementById("chat-channel-select"),
    chatKeepLoaded: document.getElementById("chat-keep-loaded"),
    btnChatSync: document.getElementById("btn-chat-sync"),
    chatSyncLabel: document.getElementById("chat-sync-label"),
    chatEmbedContainer: document.getElementById("chat-embed-container"),
    emptyState: document.getElementById("empty-state"),
    // Bouton "+" du menu, TOUJOURS affiché (mode Réorganiser ou non) : il
    // ouvre la fenêtre "Changer les streams" (voir openModal()). L'autre
    // point d'entrée est le bouton de l'état vide (btnEmptyAdd, plus bas),
    // quand aucun stream n'est affiché. Pas de bouton "Copier le lien" dans
    // le menu : on partage une disposition (bouton de sa ligne, section 11)
    // ou toute la configuration (bas de la fenêtre, section 12).
    btnAdd: document.getElementById("btn-add"),
    // "Terminer" : visible uniquement en mode Réorganiser, il en sort (voir
    // exitReorderMode()). On y entre par "Réorganiser le mur", dans la
    // fenêtre "+" (enterReorderModeFromLayouts(), section 11).
    btnFinishReorder: document.getElementById("btn-finish-reorder"),
    // "Réinitialiser la vue" : visible uniquement en mode Réorganiser, actif
    // seulement quand la disposition affichée a été ajustée à la main (voir
    // applyGridLayout() et resetManualLayout(), section 5).
    btnResetLayout: document.getElementById("btn-reset-layout"),
    btnToggleChat: document.getElementById("btn-toggle-chat"),
    // Masquage automatique de l'en-tête (plein écran), voir la section 9.
    btnToggleHeader: document.getElementById("btn-toggle-header"),
    btnEmptyAdd: document.getElementById("btn-empty-add"),
    toast: document.getElementById("toast"),
    modalOverlay: document.getElementById("modal-overlay"),
    modalAddInput: document.getElementById("modal-add-input"),
    modalAddBtn: document.getElementById("modal-add-btn"),
    modalAddError: document.getElementById("modal-add-error"),
    modalChannelsList: document.getElementById("modal-channels-list"),
    // Case "Enlever les streams hors ligne", sous la liste (section 10).
    modalRemoveOffline: document.getElementById("modal-remove-offline"),
    // <datalist> d'auto-complétion du champ d'ajout, voir
    // renderKnownChannelsDatalist() (section 11 de documentation.md).
    modalKnownChannels: document.getElementById("modal-known-channels"),
    modalConfirm: document.getElementById("modal-confirm"),
    // Transfert de la configuration (bas de la fenêtre "Changer les
    // streams") et sa fenêtre de confirmation d'import, voir la section 12.
    configCopyLinkBtn: document.getElementById("config-copy-link-btn"),
    configDownloadBtn: document.getElementById("config-download-btn"),
    configImportBtn: document.getElementById("config-import-btn"),
    configImportInput: document.getElementById("config-import-input"),
    configFeedback: document.getElementById("config-feedback"),
    importOverlay: document.getElementById("import-overlay"),
    importSummary: document.getElementById("import-summary"),
    importReplaceBtn: document.getElementById("import-replace-btn"),
    importMergeBtn: document.getElementById("import-merge-btn"),
    importCancelBtn: document.getElementById("import-cancel-btn"),
    // Dispositions (section 11), dans la fenêtre "Changer les streams" : la
    // rubrique repliable (titre-bouton, contenu), "Réorganiser le mur",
    // disposition affichée ("Mettre à jour", "Rétablir"), enregistrement (nom,
    // "Retenir les streams"), liste, dispositions conseillées, et leur message
    // dans le pied de la fenêtre.
    modalLayouts: document.getElementById("modal-layouts"),
    layoutsToggle: document.getElementById("layouts-toggle"),
    layoutsBody: document.getElementById("layouts-body"),
    layoutsReorderBtn: document.getElementById("layouts-reorder-btn"),
    layoutsStatus: document.getElementById("layouts-status"),
    layoutsStatusText: document.getElementById("layouts-status-text"),
    layoutsUpdateBtn: document.getElementById("layouts-update-btn"),
    layoutsRestoreBtn: document.getElementById("layouts-restore-btn"),
    layoutNameInput: document.getElementById("layout-name-input"),
    layoutKeepStreams: document.getElementById("layout-keep-streams"),
    layoutSaveBtn: document.getElementById("layout-save-btn"),
    layoutsCount: document.getElementById("layouts-count"),
    layoutsList: document.getElementById("layouts-list"),
    layoutsGallery: document.getElementById("layouts-gallery"),
    layoutsFeedback: document.getElementById("layouts-feedback"),
    // Fenêtre d'aide (bouton « i » de l'en-tête), voir la section 14.
    btnHelp: document.getElementById("btn-help"),
    helpOverlay: document.getElementById("help-overlay"),
    helpDialog: document.getElementById("help-dialog"),
    // Bouton de langue (« EN » / « FR »), voir la section 15.
    helpLang: document.getElementById("help-lang"),
    helpToggleTheme: document.getElementById("help-toggle-theme"),
    helpClose: document.getElementById("help-close"),
    // Zone de l'aide qui défile, ses sections, et les rubriques du sommaire
    // (chacune porte `data-help-target` = l'id de la section visée).
    helpBody: document.getElementById("help-body"),
    helpSections: Array.from(document.querySelectorAll(".help-section")),
    helpTocLinks: Array.from(document.querySelectorAll(".help-toc-link")),
  };

  /* ==========================================================================
   * 3. UTILITAIRES
   * ========================================================================== */

  /**
   * Nettoie une chaîne fournie par l'utilisateur pour en extraire un nom de
   * chaîne Twitch valide. Accepte aussi bien "zerator" que
   * "https://www.twitch.tv/zerator" ou "twitch.tv/zerator/". Utilisée pour
   * les chaînes venant du hash d'URL (readChannelsFromHash) : contexte sans
   * retour utilisateur possible, donc on corrige silencieusement plutôt que
   * de rejeter. Pour la saisie dans la modale, voir `validateChannelName()`
   * ci-dessous, qui EXPLIQUE l'erreur au lieu de la corriger en silence.
   * @param {string} raw
   * @returns {string} nom de chaîne en minuscules, ou chaîne vide si invalide
   */
  function sanitizeChannelName(raw) {
    if (!raw) return "";
    let value = raw.trim().toLowerCase();

    if (value.includes("twitch.tv/")) {
      const parts = value.split("twitch.tv/")[1] || "";
      value = parts.split("/")[0];
    }

    value = value.replace(/[^a-z0-9_]/g, "");
    return value;
  }

  /**
   * Valide un nom de chaîne saisi dans la modale "Changer les streams",
   * SANS retirer silencieusement les caractères invalides (contrairement à
   * `sanitizeChannelName()`) : le but est de pouvoir expliquer précisément
   * à l'utilisateur pourquoi son entrée est refusée — avant même de tenter
   * de créer un lecteur, plutôt que de le laisser découvrir le problème via
   * l'écran d'erreur générique de Twitch.
   *
   * Règles Twitch (noms d'utilisateur) : lettres, chiffres et underscore
   * uniquement, 25 caractères au plus. Un nouveau compte en demande au moins 4,
   * mais des chaînes existantes sont plus courtes ("xqc", "ea") : on accepte
   * donc dès 2 caractères.
   * Voir https://help.twitch.tv/s/article/username-faq
   *
   * @param {string} raw texte saisi (nom simple ou URL twitch.tv/...)
   * @returns {{ok: true, name: string} | {ok: false, message: string}}
   */
  function validateChannelName(raw) {
    const trimmed = (raw || "").trim();
    if (!trimmed) {
      return { ok: false, message: t("error.channel.empty") };
    }

    // Accepte de coller une URL twitch.tv complète (même logique que
    // sanitizeChannelName, dupliquée ici car on ne veut PAS que ce qui
    // suit retire silencieusement les caractères invalides).
    let value = trimmed.toLowerCase();
    if (value.includes("twitch.tv/")) {
      value = value.split("twitch.tv/")[1] || "";
      value = value.split(/[/?#]/)[0];
    }

    if (!/^[a-z0-9_]+$/.test(value)) {
      return {
        ok: false,
        message: t("error.channel.chars"),
      };
    }
    if (value.length < 2 || value.length > 25) {
      return {
        ok: false,
        message: t("error.channel.length"),
      };
    }

    return { ok: true, name: value };
  }

  /**
   * Échappe les caractères HTML spéciaux d'une chaîne, pour pouvoir
   * l'insérer sans risque dans un gabarit `innerHTML`. Contrairement aux
   * noms de chaînes Twitch (restreints à [a-z0-9_] par construction), les
   * noms de dispositions sont du texte libre saisi par l'utilisateur : ils
   * DOIVENT être échappés avant insertion (ou posés par `textContent`).
   * @param {string} value
   * @returns {string}
   */
  function escapeHtml(value) {
    const div = document.createElement("div");
    div.textContent = value;
    return div.innerHTML;
  }

  /**
   * Renvoie le nom d'hôte à utiliser comme paramètre "parent" pour les
   * embeds Twitch. Twitch exige que le domaine d'accueil soit déclaré
   * explicitement pour autoriser l'affichage de l'iframe.
   * @returns {string}
   */
  function getParentDomain() {
    return window.location.hostname || "localhost";
  }

  /**
   * File d'attente des callbacks en attente du SDK Twitch, et minuteur de
   * scrutation partagé (voir `whenTwitchReady()` juste en dessous).
   * `null` tant qu'aucun appel n'a eu besoin d'attendre.
   * @type {Array<() => void>|null}
   */
  let pendingTwitchReadyCallbacks = null;

  /** Nombre maximal de scrutations (à 50ms d'intervalle, donc ~30s) avant
   *  d'abandonner : évite une scrutation infinie si le SDK Twitch ne se
   *  charge jamais (bloqueur de publicité, coupure réseau...). */
  const TWITCH_READY_MAX_ATTEMPTS = 600;

  /**
   * Attend que le SDK Twitch (window.Twitch) soit chargé avant d'exécuter
   * le callback. Le script est chargé en "defer" donc il peut ne pas être
   * encore disponible au moment où app.js s'exécute — c'est systématiquement
   * le cas juste après le chargement de la page, quand `renderPlayersGrid()`
   * appelle `mountPlayer()` pour chaque chaîne visible d'un coup.
   *
   * Optimisation : tous les appels effectués avant que le SDK soit prêt
   * partagent UNE SEULE scrutation (`setInterval`), au lieu d'en démarrer
   * une par appel. Sans ça, afficher N streams au chargement démarrait N
   * minuteurs indépendants, vérifiant tous exactement la même condition
   * (`window.Twitch && window.Twitch.Player`) toutes les 50ms jusqu'à ce
   * que chacun se résolve séparément — un travail redondant qui grandit
   * avec le nombre de streams.
   * @param {() => void} callback
   */
  function whenTwitchReady(callback) {
    if (window.Twitch && window.Twitch.Player) {
      callback();
      return;
    }

    if (!pendingTwitchReadyCallbacks) {
      pendingTwitchReadyCallbacks = [];
      let attempts = 0;
      const interval = setInterval(() => {
        attempts++;
        if (window.Twitch && window.Twitch.Player) {
          clearInterval(interval);
          const callbacks = pendingTwitchReadyCallbacks;
          pendingTwitchReadyCallbacks = null;
          callbacks.forEach((cb) => cb());
        } else if (attempts >= TWITCH_READY_MAX_ATTEMPTS) {
          // Abandon : évite de scruter indéfiniment si le script Twitch
          // n'a jamais pu se charger. Les callbacks en attente ne seront
          // jamais appelés (aucun lecteur ne peut de toute façon être créé
          // sans le SDK) ; un nouvel appel à whenTwitchReady() plus tard
          // (ex. ajout d'une nouvelle chaîne) redémarrera une scrutation.
          clearInterval(interval);
          pendingTwitchReadyCallbacks = null;
          console.warn(
            "StreamWall: le SDK Twitch (embed/v1.js) ne s'est jamais chargé " +
              "— vérifiez la connexion réseau ou un éventuel bloqueur de publicité."
          );
        }
      }, 50);
    }

    pendingTwitchReadyCallbacks.push(callback);
  }

  /**
   * Renvoie la liste ordonnée des noms de chaînes actuellement VISIBLES
   * (celles à afficher dans la grille), dérivée de `state.entries`.
   * @returns {string[]}
   */
  function getVisibleChannels() {
    return state.entries.filter((entry) => entry.visible).map((entry) => entry.name);
  }

  /**
   * Sous-ensemble de `state.featuredChannels` réellement exploitable :
   * uniquement les chaînes encore VISIBLES, dans le même ordre (l'ordre
   * décide qui occupe le quart supérieur gauche vs droit, voir
   * `applyGridLayout()`, et qui démarre avec le son, voir
   * `mountPlayer()`). Une chaîne décochée ou oubliée PERD son étoile :
   * `applyEntriesChange()` et `init()` enregistrent ce sous-ensemble. Recochée,
   * elle revient donc comme une nouvelle chaîne.
   * @param {string[]} [visibleChannels] - voir `getVisibleChannels()`.
   * @returns {string[]}
   */
  function getActiveFeaturedChannels(visibleChannels) {
    const visible = visibleChannels || getVisibleChannels();
    return state.featuredChannels.filter((channel) => visible.includes(channel));
  }

  /**
   * Indique si la mise en avant doit s'appliquer visuellement (une ou
   * deux tuiles occupant chacune un quart de la zone, en haut, voir
   * `getDefaultPins()`, section 5). Il faut :
   *  - qu'au moins une chaîne mise en avant soit encore visible (voir
   *    `getActiveFeaturedChannels()`) ;
   *  - qu'il reste au moins une AUTRE chaîne visible à côté d'elle(s),
   *    sinon la mise en avant n'a pas de sens (rien avec quoi "partager"
   *    l'espace) : autant utiliser toute la surface disponible, comme en
   *    l'absence de mise en avant.
   * @param {string[]} [visibleChannels] - résultat déjà calculé de
   *   `getVisibleChannels()`, à passer quand l'appelant l'a déjà sous la
   *   main (voir `applyGridLayout()`/`renderPlayersGrid()`) pour éviter de
   *   refiltrer `state.entries` une deuxième fois inutilement. Recalculé
   *   ici si omis.
   * @returns {boolean}
   */
  function isFeatureSplitActive(visibleChannels) {
    const visible = visibleChannels || getVisibleChannels();
    const active = getActiveFeaturedChannels(visible);
    return active.length > 0 && visible.length > active.length;
  }

  /**
   * Le stream principal (emplacement 0) : le premier mis en avant si la mise en
   * avant est active, sinon le premier affiché.
   * @returns {string|undefined} `undefined` sans aucun stream affiché
   */
  function getMainChannel() {
    const visible = getVisibleChannels();
    return isFeatureSplitActive(visible) ? getActiveFeaturedChannels(visible)[0] : visible[0];
  }

  /* ==========================================================================
   * 4. GESTION DE L'URL (ROUTING PAR HASH) & PERSISTANCE
   * ========================================================================== */

  function readChannelsFromHash() {
    const hash = window.location.hash.replace(/^#/, "");
    // Un lien de configuration (`#config=…`, section 12) ne porte aucune chaîne.
    if (!hash || hash.startsWith(CONFIG_HASH_PREFIX)) return [];
    return hash
      .split("/")
      .map(sanitizeChannelName)
      .filter(Boolean);
  }

  function writeChannelsToHash() {
    const newHash = "#" + getVisibleChannels().join("/");
    history.replaceState(null, "", newHash || "#");
  }

  /**
   * Sauvegarde l'état courant en localStorage (liste complète des chaînes
   * connues, visibilité du chat, chaîne de chat, mode Réorganiser, thème,
   * chaînes mises en avant, dispositions enregistrées et disposition
   * appliquée, case "Enlever les streams hors ligne" et chaînes en ajout
   * automatique). L'en-tête masqué ne l'est pas : il vaut pour la visite
   * en cours seulement (voir `applyHeaderAutoHide()`).
   */
  function persistState() {
    try {
      localStorage.setItem(STORAGE_KEY_ENTRIES, JSON.stringify(state.entries));
      localStorage.setItem(STORAGE_KEY_CHAT_VISIBLE, JSON.stringify(state.chatVisible));
      localStorage.setItem(STORAGE_KEY_CHAT_CHANNEL, state.chatChannel || "");
      localStorage.setItem(STORAGE_KEY_KEPT_CHATS, JSON.stringify(state.keptChats));
      localStorage.setItem(STORAGE_KEY_CHAT_SYNC, JSON.stringify(state.chatSync));
      localStorage.setItem(STORAGE_KEY_REMOVE_OFFLINE, JSON.stringify(state.removeOffline));
      localStorage.setItem(STORAGE_KEY_AUTO_ADD, JSON.stringify(state.autoAddChannels));
      localStorage.setItem(STORAGE_KEY_REORDER_MODE, JSON.stringify(state.reorderMode));
      localStorage.setItem(STORAGE_KEY_THEME, state.theme);
      localStorage.setItem(STORAGE_KEY_FEATURED, JSON.stringify(state.featuredChannels));
      localStorage.setItem(STORAGE_KEY_SAVED_LAYOUTS, JSON.stringify(state.layouts));
      if (state.activeLayout) {
        localStorage.setItem(STORAGE_KEY_ACTIVE_LAYOUT, JSON.stringify(state.activeLayout));
      } else {
        localStorage.removeItem(STORAGE_KEY_ACTIVE_LAYOUT);
      }
    } catch (err) {
      // localStorage peut être indisponible (navigation privée stricte, etc.)
      console.warn("StreamWall: impossible d'écrire dans localStorage.", err);
    }
  }

  /**
   * Détermine l'état initial de l'application au chargement.
   */
  function loadInitialState() {
    const hashChannels = readChannelsFromHash();

    let savedEntries = [];
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ENTRIES);
      if (saved) savedEntries = JSON.parse(saved);
    } catch (err) {
      savedEntries = [];
    }
    if (!Array.isArray(savedEntries)) savedEntries = [];
    // Défense si le localStorage a été modifié à la main : des noms de chaînes
    // valides (ils sont insérés dans des gabarits HTML), sans doublon.
    const seenNames = new Set();
    savedEntries = savedEntries.flatMap((entry) => {
      const name = entry && typeof entry.name === "string" ? sanitizeChannelName(entry.name) : "";
      if (!name || seenNames.has(name)) return [];
      seenNames.add(name);
      return [{ name, visible: entry.visible === true }];
    });

    if (hashChannels.length > 0) {
      const savedByName = new Map(savedEntries.map((e) => [e.name, e]));
      const entries = [];

      hashChannels.forEach((name) => {
        entries.push({ name, visible: true });
        savedByName.delete(name);
      });
      savedByName.forEach((entry) => {
        entries.push({ name: entry.name, visible: false });
      });

      state.entries = entries;
    } else {
      state.entries = savedEntries;
    }

    try {
      // `savedVisible === null` : première visite, rien encore en
      // localStorage — le chat démarre alors MASQUÉ par défaut (voir
      // aussi `state.chatVisible` plus haut et `#chat-panel` dans
      // index.html, qui porte `hidden` dès le HTML pour éviter un flash
      // de panneau visible avant que ce script ne s'exécute).
      const savedVisible = localStorage.getItem(STORAGE_KEY_CHAT_VISIBLE);
      state.chatVisible = savedVisible === null ? false : JSON.parse(savedVisible);
    } catch (err) {
      state.chatVisible = false;
    }

    try {
      state.chatChannel = localStorage.getItem(STORAGE_KEY_CHAT_CHANNEL) || null;
    } catch (err) {
      state.chatChannel = null;
    }

    try {
      const savedKept = localStorage.getItem(STORAGE_KEY_KEPT_CHATS);
      state.keptChats = savedKept ? JSON.parse(savedKept) : [];
    } catch (err) {
      state.keptChats = [];
    }
    // Défense si le localStorage a été modifié à la main : un tableau de noms.
    if (!Array.isArray(state.keptChats)) state.keptChats = [];
    state.keptChats = state.keptChats.filter((channel) => typeof channel === "string");

    try {
      // Active par défaut : seul un arrêt explicite est retenu.
      state.chatSync = localStorage.getItem(STORAGE_KEY_CHAT_SYNC) !== "false";
    } catch (err) {
      state.chatSync = true;
    }

    // Le mur suit les lives (section 10) : la case "Enlever les streams hors
    // ligne" est inactive par défaut ; les chaînes en ajout automatique sont
    // des noms valides, sans doublon, et encore dans la liste.
    try {
      state.removeOffline = localStorage.getItem(STORAGE_KEY_REMOVE_OFFLINE) === "true";
    } catch (err) {
      state.removeOffline = false;
    }
    try {
      const savedAutoAdd = localStorage.getItem(STORAGE_KEY_AUTO_ADD);
      state.autoAddChannels = savedAutoAdd ? JSON.parse(savedAutoAdd) : [];
    } catch (err) {
      state.autoAddChannels = [];
    }
    if (!Array.isArray(state.autoAddChannels)) state.autoAddChannels = [];
    const knownNames = new Set(state.entries.map((entry) => entry.name));
    state.autoAddChannels = [
      ...new Set(state.autoAddChannels.map((name) => (typeof name === "string" ? sanitizeChannelName(name) : ""))),
    ].filter((name) => knownNames.has(name));

    try {
      const savedReorder = localStorage.getItem(STORAGE_KEY_REORDER_MODE);
      state.reorderMode = savedReorder === null ? false : JSON.parse(savedReorder);
    } catch (err) {
      state.reorderMode = false;
    }

    // Le thème a déjà été appliqué au <html> par le script inline de
    // index.html (pour éviter un flash) ; on relit simplement la même
    // valeur ici pour que `state.theme` reste synchronisé.
    try {
      const savedTheme = localStorage.getItem(STORAGE_KEY_THEME);
      state.theme = savedTheme === "light" ? "light" : "dark";
    } catch (err) {
      state.theme = "dark";
    }

    try {
      // Une version antérieure de StreamWall stockait ici une simple
      // chaîne de caractères (un seul stream pouvait être mis en avant),
      // pas un JSON valide : `JSON.parse()` échoue alors proprement sur
      // cette ancienne valeur et tombe dans le `catch` ci-dessous, qui
      // repart simplement sans aucune mise en avant — migration silencieuse
      // sans planter, au prix de perdre ce seul réglage lors de la mise à
      // jour (compromis largement acceptable pour un état aussi mineur).
      const savedFeatured = localStorage.getItem(STORAGE_KEY_FEATURED);
      state.featuredChannels = savedFeatured ? JSON.parse(savedFeatured) : [];
    } catch (err) {
      state.featuredChannels = [];
    }
    if (!Array.isArray(state.featuredChannels)) state.featuredChannels = [];
    // Défense en profondeur si le localStorage a été modifié manuellement
    // (ou date d'une ancienne version stockant une simple chaîne) : ne
    // jamais dépasser MAX_FEATURED_CHANNELS.
    state.featuredChannels = state.featuredChannels
      .filter((channel) => typeof channel === "string")
      .slice(0, MAX_FEATURED_CHANNELS);

    // Dispositions enregistrées (section 11) : les illisibles sont écartées
    // (voir sanitizeLayouts()).
    try {
      const savedLayouts = localStorage.getItem(STORAGE_KEY_SAVED_LAYOUTS);
      state.layouts = sanitizeLayouts(savedLayouts ? JSON.parse(savedLayouts) : []);
    } catch (err) {
      state.layouts = [];
    }
    try {
      const savedActive = localStorage.getItem(STORAGE_KEY_ACTIVE_LAYOUT);
      state.activeLayout = sanitizeActiveLayout(savedActive ? JSON.parse(savedActive) : null);
    } catch (err) {
      state.activeLayout = null;
    }
    // Dispositions favorites et modèles de disposition d'une version
    // précédente : convertis en dispositions, une fois pour toutes.
    if (migrateLegacyLayouts()) persistState();
    // Une disposition supprimée entre-temps (ou écartée ci-dessus) ne peut
    // plus être "appliquée" ; une disposition conseillée (`builtin:…`), si.
    if (state.activeLayout && !getLayoutById(state.activeLayout.id)) {
      state.activeLayout = null;
    }

    const visible = getVisibleChannels();
    if (!visible.includes(state.chatChannel)) {
      state.chatChannel = visible[0] || null;
    }

    writeChannelsToHash();
  }

  /* ==========================================================================
   * 5. DISPOSITION DES TUILES : 100% DE L'ESPACE, TAILLES AJUSTABLES PAR L'ANGLE
   * ========================================================================== */

  /*
   * MODÈLE DE DISPOSITION (à lire en premier)
   *
   * La zone vidéo est PAVÉE en CELLULES : des rectangles qui se touchent,
   * sans trou ni chevauchement, et dont la réunion est exactement la zone
   * entière. Chaque tuile occupe une cellule (elle en est la version
   * réduite de `GRID_GAP / 2` sur chaque côté qui touche une autre tuile :
   * c'est ce qui crée l'écart entre deux tuiles voisines). Comme les
   * cellules pavent toute la zone, les tuiles remplissent TOUJOURS 100% de
   * l'espace disponible, quel que soit leur nombre, quelles que soient
   * leurs tailles : aucune case vide.
   *
   * EMPLACEMENTS. Les streams visibles occupent des EMPLACEMENTS numérotés :
   * d'abord les streams mis en avant (dans l'ordre de
   * `state.featuredChannels`), puis tous les autres dans l'ordre
   * d'affichage. Le stream n°i s'affiche dans l'emplacement n°i. Réordonner
   * les streams (glisser-déposer, flèches) échange donc des emplacements
   * sans toucher aux tailles : elles appartiennent aux EMPLACEMENTS, pas
   * aux chaînes.
   *
   * ÉPINGLES ET TUILES LIBRES. Un emplacement est soit ÉPINGLÉ, soit LIBRE :
   *  - une ÉPINGLE (`Pin`) est un rectangle voulu, en FRACTIONS de la zone
   *    (`x0`, `y0`, `x1`, `y1` entre 0 et 1) — jamais des pixels, pour
   *    survivre telles quelles à un redimensionnement de la fenêtre, à
   *    l'ouverture du chat, etc. Les streams mis en avant sont épinglés par
   *    défaut (le quart supérieur gauche pour un seul, les deux quarts
   *    supérieurs pour deux : voir `getDefaultPins()`), et tout emplacement
   *    que l'utilisateur redimensionne à la main le devient à son tour ;
   *  - un emplacement LIBRE n'impose rien : le solveur (voir plus bas) lui
   *    donne la place qui reste, en gardant les tuiles libres de taille à
   *    peu près ÉGALE entre elles.
   *
   * LE SOLVEUR (`solveLayout()`) découpe récursivement la zone en deux par
   * une coupe horizontale ou verticale (une "partition guillotine"). Une
   * coupe passe toujours par le bord d'une épingle, sans jamais en
   * traverser une : les épingles sont donc respectées exactement, tant qu'il
   * reste assez de tuiles libres pour remplir l'espace autour. Les tuiles
   * libres sont réparties entre les deux côtés au prorata de leur espace
   * LIBRE (surface moins celle des épingles), de façon à ce que les tuiles
   * aient des surfaces les plus proches possible d'un côté à l'autre ; une
   * région sans épingle est remplie par une grille régulière
   * (`evenGridCells()`). C'est ce qui fait que, quand on agrandit une
   * tuile, TOUTES les autres se réorganisent autour d'elle en gardant une
   * taille comparable, au lieu que seules les voisines rétrécissent.
   * Quand il ne reste pas assez de tuiles libres pour remplir l'espace
   * autour d'une épingle, celle-ci est étirée jusqu'au bord de sa région
   * (elle ne peut pas laisser de trou). Le solveur REVIENT EN ARRIÈRE quand
   * une répartition des tuiles libres mène à une impasse plus bas, et,
   * s'il n'existe vraiment aucune disposition qui respecte toutes les
   * épingles, abandonne les moins prioritaires une à une (voir
   * `solveLayout()`) plutôt que de laisser un trou. Pour une disposition
   * ajustée à la main, il COMPARE en plus plusieurs stratégies (ordre des
   * coupes, marges fines avalées ou non : voir `LAYOUT_STRATEGIES`) et garde
   * celle dont la plus petite VIDÉO est la plus grande : c'est ce qui évite
   * qu'une tuile agrandie laisse à côté d'elle une "lamelle" (une tuile
   * étroite ou aplatie dont la vidéo 16:9 est minuscule) alors que les autres
   * rangées gardent de grandes tuiles.
   *
   * TAILLE MINIMALE DE TWITCH. Si la disposition par défaut donne des tuiles trop
   * petites pour que Twitch les lise, une autre la remplace quand elle garde le
   * stream principal, ou plus de streams, en lecture (`getPlayableCells()`).
   *
   * DISPOSITION PAR DÉFAUT OU MANUELLE. Tant que l'utilisateur n'a rien
   * redimensionné, les épingles sont celles par défaut (aucune sans mise en
   * avant : tout est libre) et la disposition est recalculée à chaque fois
   * d'après la taille de la zone. Au premier redimensionnement, les
   * épingles en vigueur sont FIGÉES et mémorisées (`manualLayouts`,
   * persisté en localStorage) sous une signature
   * `"<favoris>:<emplacements>"` (voir `getLayoutSignature()`) : elles sont
   * réutilisées tant que le nombre de streams ET de favoris reste le même,
   * et retrouvées si on revient plus tard à cette combinaison. Le bouton
   * "Réinitialiser la vue" les oublie.
   *
   * LE REDIMENSIONNEMENT n'existe qu'en mode Réorganiser, via une poignée
   * dans chacun des quatre angles de chaque tuile (voir la fin de cette
   * section).
   */

  /**
   * @typedef {{x: number, y: number, w: number, h: number}} Rect
   * @typedef {{x0: number, y0: number, x1: number, y1: number}} Pin
   */

  /** Tolérance (en pixels) des comparaisons de coordonnées. */
  const LAYOUT_EPSILON = 0.5;

  /** Taille minimale d'une CELLULE : celle d'une tuile, plus l'écart. */
  const MIN_CELL_WIDTH = MIN_TILE_WIDTH + GRID_GAP;
  const MIN_CELL_HEIGHT = MIN_TILE_HEIGHT + GRID_GAP;

  /** Nombre maximum de répartitions de tuiles libres essayées pour une même
   *  coupe, de la meilleure à la moins bonne (voir `allocationOptions()`). */
  const MAX_ALLOCATION_OPTIONS = 4;

  /**
   * Stratégies que `solveLayout()` compare quand des tuiles ont été
   * redimensionnées à la main : il garde celle qui donne la plus grande
   * PLUS PETITE VIDÉO (voir `getFreeVideoQuality()`).
   *  - `axes` : l'ordre dans lequel les coupes sont essayées. Horizontales
   *    d'abord donne des bandes pleine largeur au-dessus et en dessous d'une
   *    tuile ; verticales d'abord, des colonnes pleine hauteur à sa gauche et
   *    à sa droite. Selon la position de la tuile, l'un des deux évite des
   *    tuiles très aplaties ;
   *  - `snapVideoWidth` : si une marge entre une tuile redimensionnée et le
   *    bord de sa région ne laisserait à une tuile libre qu'une vidéo plus
   *    étroite que cela (en pixels), la marge est AVALÉE par la tuile
   *    redimensionnée (elle s'étire jusqu'au bord) au lieu de recevoir une
   *    tuile libre. 0 : seules les marges trop fines pour une tuile (voir
   *    `fitPinnedCell()`). Une marge à peine assez large pour une tuile donne
   *    une LAMELLE (par exemple 150 × 300 px, dont la vidéo 16:9 ne fait que
   *    150 × 84) : mieux vaut, si la comparaison le montre, que la tuile
   *    s'étire. Deux niveaux (170 et 220 px), volontairement modestes :
   *    l'étirement est un "aimant" qui empêche de laisser une marge plus fine
   *    que lui, et un aimant trop fort donnerait l'impression qu'un
   *    glissement ne fait rien (le seuil est de toute façon plafonné à 14% de
   *    la zone, voir `getSnapForVideoWidth()`).
   * L'ordre est celui de préférence : à qualité (presque) égale, la première
   * gagne, donc la disposition la plus proche de ce que l'utilisateur a
   * demandé.
   */
  const LAYOUT_STRATEGIES = [
    { axes: ["y", "x"], snapVideoWidth: 0 },
    { axes: ["x", "y"], snapVideoWidth: 0 },
    { axes: ["y", "x"], snapVideoWidth: 170 },
    { axes: ["x", "y"], snapVideoWidth: 170 },
    { axes: ["y", "x"], snapVideoWidth: 220 },
    { axes: ["x", "y"], snapVideoWidth: 220 },
  ];

  /** Une stratégie n'est retenue au détriment d'une plus préférée que si sa
   *  plus petite vidéo est au moins de 3% plus grande : évite de changer de
   *  disposition pour un gain négligeable. */
  const STRATEGY_MIN_GAIN = 1.03;

  /** Nombre maximum d'appels récursifs de `solveRegion()` par tentative :
   *  borne le retour en arrière pour qu'un cas pathologique ne puisse jamais
   *  figer la page. Très largement suffisant en pratique (une disposition
   *  ordinaire en demande quelques dizaines). */
  const SOLVER_BUDGET = 600;

  /** Borne `value` entre `min` et `max`. */
  function clampNumber(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  /**
   * Détermine, pour un nombre de tuiles donné et un espace donné, le nombre
   * de colonnes/lignes qui se rapproche le plus d'une disposition "au format
   * vidéo standard" (16:9 par tuile).
   *
   * Cette fonction ne fixe PAS la taille finale des tuiles : elle sert
   * uniquement à CHOISIR le nombre de rangées d'une grille régulière (voir
   * `evenGridCells()`). Pour départager les candidats, on simule la taille
   * qu'aurait une tuile 16:9 dans chaque grille candidate (en la contraignant
   * par la dimension la plus limitante de sa cellule) et on retient celle
   * qui donnerait la plus grande tuile : un bon indicateur de "quelle
   * disposition ressemble le plus à une vraie grille vidéo".
   *
   * Principe : pour chaque nombre de colonnes possible (de 1 à N), on en
   * déduit le nombre de lignes nécessaires (arrondi supérieur), puis la
   * taille que prendrait une tuile 16:9 dans la cellule résultante.
   *
   * @param {number} containerWidth  largeur disponible en pixels
   * @param {number} containerHeight hauteur disponible en pixels
   * @param {number} itemCount       nombre de tuiles à placer
   * @param {number} gap             écart entre tuiles en pixels
   * @param {number} aspectRatio     ratio largeur/hauteur cible d'une tuile
   * @returns {{cols:number, rows:number, tileWidth:number, tileHeight:number}|null}
   *   `tileWidth`/`tileHeight` ne sont que la taille SIMULÉE ayant servi à
   *   départager les candidats.
   */
  function computeBestGrid(containerWidth, containerHeight, itemCount, gap, aspectRatio) {
    if (itemCount <= 0 || containerWidth <= 0 || containerHeight <= 0) return null;

    let best = null;

    for (let cols = 1; cols <= itemCount; cols++) {
      const rows = Math.ceil(itemCount / cols);

      const availableWidth = containerWidth - gap * (cols - 1);
      const availableHeight = containerHeight - gap * (rows - 1);
      if (availableWidth <= 0 || availableHeight <= 0) continue;

      const cellWidth = availableWidth / cols;
      const cellHeight = availableHeight / rows;

      // On fait tenir une tuile 16:9 dans la cellule (cellWidth x cellHeight)
      // en la contraignant par la dimension la plus limitante.
      let tileWidth = cellWidth;
      let tileHeight = tileWidth / aspectRatio;
      if (tileHeight > cellHeight) {
        tileHeight = cellHeight;
        tileWidth = tileHeight * aspectRatio;
      }

      const area = tileWidth * tileHeight;
      if (!best || area > best.area) {
        best = { cols, rows, tileWidth, tileHeight, area };
      }
    }

    return best;
  }

  /* ---- Géométrie des cellules ---- */

  /**
   * Convertit une épingle (fractions) en cellule (pixels).
   * @param {Pin} pin
   * @param {number} width
   * @param {number} height
   * @returns {Rect}
   */
  function pinToCell(pin, width, height) {
    return {
      x: pin.x0 * width,
      y: pin.y0 * height,
      w: (pin.x1 - pin.x0) * width,
      h: (pin.y1 - pin.y0) * height,
    };
  }

  /**
   * Convertit une cellule (pixels) en épingle (fractions).
   * @param {Rect} cell
   * @param {number} width
   * @param {number} height
   * @returns {Pin}
   */
  function cellToPin(cell, width, height) {
    return {
      x0: cell.x / width,
      y0: cell.y / height,
      x1: (cell.x + cell.w) / width,
      y1: (cell.y + cell.h) / height,
    };
  }

  /** Deux cellules se chevauchent-elles (surface commune non nulle) ? */
  function cellsOverlap(a, b) {
    const overlapX = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
    const overlapY = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
    return overlapX > LAYOUT_EPSILON && overlapY > LAYOUT_EPSILON;
  }

  /**
   * La tuile d'une cellule : la cellule, réduite de la moitié de l'écart sur
   * chaque côté qui touche une AUTRE cellule (pas sur ceux qui touchent le
   * bord de la zone). Deux tuiles voisines sont ainsi séparées d'un écart
   * `GRID_GAP` exact, et les tuiles collées au bord de la zone n'ont aucune
   * marge de plus que le padding du conteneur.
   * @param {Rect} cell
   * @param {number} width largeur de la zone
   * @param {number} height hauteur de la zone
   * @returns {Rect}
   */
  function cellToTile(cell, width, height) {
    const half = GRID_GAP / 2;
    const left = cell.x > LAYOUT_EPSILON ? half : 0;
    const top = cell.y > LAYOUT_EPSILON ? half : 0;
    const right = cell.x + cell.w < width - LAYOUT_EPSILON ? half : 0;
    const bottom = cell.y + cell.h < height - LAYOUT_EPSILON ? half : 0;
    return {
      x: cell.x + left,
      y: cell.y + top,
      w: Math.max(0, cell.w - left - right),
      h: Math.max(0, cell.h - top - bottom),
    };
  }

  /**
   * Pave `region` avec `count` cellules régulières : des rangées, chacune
   * découpée en cellules de largeur égale, dont la hauteur suit le format vidéo
   * (voir `getRowHeights()`). Le nombre de rangées vient de `computeBestGrid()` (la grille qui donnerait les plus
   * grandes tuiles 16:9 pour cet espace). Les `count` cellules sont réparties
   * aussi également que possible sur les rangées (5 sur 2 rangées : 2 + 3 ;
   * 7 sur 3 : 2 + 2 + 3 : les grandes vidéos en haut, où se trouve le stream
   * principal), et chaque rangée occupe toute la largeur — d'où les
   * 100% de l'espace, même quand `count` n'est pas un produit rond.
   * @param {Rect} region
   * @param {number} count nombre de cellules (≥ 1)
   * @returns {Rect[]} dans l'ordre de lecture (haut en bas, gauche à droite)
   */
  function evenGridCells(region, count) {
    const grid = computeBestGrid(region.w, region.h, count, GRID_GAP, TILE_ASPECT_RATIO);
    // Repli (région minuscule où aucune grille ne tient) : à peu près carrée.
    const rows = grid ? grid.rows : Math.ceil(Math.sqrt(count));

    // Les `extra` dernières rangées reçoivent une cellule de plus. `base`
    // vaut toujours au moins 1, car `rows` = ceil(count / cols) ≤ count.
    const base = Math.floor(count / rows);
    const extra = count % rows;

    const rowCounts = Array.from({ length: rows }, (_, row) => base + (row >= rows - extra ? 1 : 0));
    return rowsToCells(region, rowCounts, getRowHeights(region, rowCounts));
  }

  /** Écran tactile : les boutons du coin y occupent une bande à côté de la vidéo
   *  (voir `updateVideoInsets()`). */
  const touchScreen = window.matchMedia("(hover: none)");

  /**
   * Hauteur de chaque rangée d'une grille : celle qu'il faut à ses vidéos 16:9,
   * pas plus, tant que les autres rangées en manquent. Une rangée de 3 tuiles
   * laisse ainsi sa hauteur inutile (des bandes noires) à la rangée de 2
   * au-dessus, dont les vidéos grandissent. Aucune vidéo n'est plus petite
   * qu'avec des rangées égales : une rangée n'est jamais réduite sous ce qu'il
   * lui faut, boutons tactiles compris. La hauteur qui reste quand toutes sont
   * servies est partagée également.
   * @param {Rect} region
   * @param {number[]} rowCounts nombre de tuiles de chaque rangée
   * @returns {number[]}
   */
  function getRowHeights(region, rowCounts) {
    // Jamais sous la hauteur où le mode Réorganiser (barre et poignées autour de
    // la vidéo) ferait passer celle-ci sous le minimum de Twitch.
    const floor = TWITCH_MIN_HEIGHT + CARD_HEADER_SIZE + CARD_GRIP_SIZE + 2 + GRID_GAP;
    const tools = touchScreen.matches ? CARD_TOOLS_SIZE : 0;
    const needs = rowCounts.map((count) =>
      Math.max(floor, region.w / count / TILE_ASPECT_RATIO + GRID_GAP + tools)
    );

    // Des moins exigeantes aux plus exigeantes : chacune prend ce qu'il lui
    // faut, dans la limite d'une part égale de ce qui reste.
    const heights = new Array(rowCounts.length);
    let left = region.h;
    let remaining = rowCounts.length;
    [...needs.keys()]
      .sort((a, b) => needs[a] - needs[b])
      .forEach((row) => {
        heights[row] = Math.min(needs[row], left / remaining);
        left -= heights[row];
        remaining--;
      });
    return heights.map((height) => height + left / rowCounts.length);
  }

  /**
   * Les cellules de rangées pleine largeur, découpées en parts égales.
   * @param {Rect} region
   * @param {number[]} rowCounts nombre de tuiles de chaque rangée
   * @param {number[]} heights hauteur de chaque rangée (somme : `region.h`)
   * @returns {Rect[]} dans l'ordre de lecture
   */
  function rowsToCells(region, rowCounts, heights) {
    const cells = [];
    let top = region.y;
    rowCounts.forEach((count, row) => {
      for (let col = 0; col < count; col++) {
        cells.push({ x: region.x + (region.w * col) / count, y: top, w: region.w / count, h: heights[row] });
      }
      top += heights[row];
    });
    return cells;
  }

  /* ---- Garder le stream principal en lecture ---- */

  /** Taille d'une cellule dont la vidéo atteint le minimum de Twitch, où qu'elle
   *  soit : la bordure de la tuile (2px) et l'écart en plus. */
  const PLAYABLE_CELL_WIDTH = TWITCH_MIN_WIDTH + 2 + GRID_GAP;
  const PLAYABLE_CELL_HEIGHT = TWITCH_MIN_HEIGHT + 2 + GRID_GAP;

  /** La tuile de cette cellule est-elle assez grande pour que Twitch lise la vidéo ? */
  function isPlayableCell(cell, width, height) {
    const tile = cellToTile(cell, width, height);
    return tile.w - 2 >= TWITCH_MIN_WIDTH && tile.h - 2 >= TWITCH_MIN_HEIGHT;
  }

  /**
   * Disposition de secours quand la disposition par défaut donnerait des tuiles
   * trop petites pour que Twitch les lise (téléphone en paysage avec le chat, très
   * nombreux streams) : égales, elles seraient souvent toutes en pause. Les premiers streams ont alors des rangées à leur taille
   * minimale ou plus, les derniers se partagent des rangées plus serrées en
   * dessous. On garde la répartition qui laisse le plus de streams en lecture,
   * puis celle dont la plus petite vidéo est la plus grande.
   * @param {number} width
   * @param {number} height
   * @param {number} count nombre de streams
   * @returns {Rect[]|null} `null` si la zone est trop petite, même pour un seul
   */
  function getPlayableCells(width, height, count) {
    const region = { x: 0, y: 0, w: width, h: height };
    const maxColumns = Math.floor((width + GRID_GAP) / PLAYABLE_CELL_WIDTH);
    const maxRows = Math.floor((height + GRID_GAP) / PLAYABLE_CELL_HEIGHT);
    const isPlayable = (cell) => isPlayableCell(cell, width, height);
    // `total` tuiles sur `rows` rangées ; les rangées les moins remplies d'abord,
    // pour que le principal ait la plus grande tuile.
    const spread = (total, rows) => Array.from({ length: rows }, (_, row) => Math.floor((total + row) / rows));

    let best = null;
    const consider = (cells) => {
      if (!isPlayable(cells[0])) return;
      if (cells.some((cell) => cell.w < MIN_CELL_WIDTH || cell.h < MIN_CELL_HEIGHT)) return;
      const playing = cells.filter(isPlayable).length;
      const quality = getFreeVideoQuality(cells, [], width, height);
      if (!best || playing > best.playing || (playing === best.playing && quality > best.quality)) {
        best = { cells, playing, quality };
      }
    };

    for (let bigRows = 1; maxColumns > 0 && bigRows <= Math.min(maxRows, count); bigRows++) {
      const capacity = bigRows * maxColumns;
      if (count <= capacity) {
        const rowCounts = spread(count, bigRows);
        consider(rowsToCells(region, rowCounts, getRowHeights(region, rowCounts)));
      }
      for (let smallRows = 1; smallRows <= count - bigRows; smallRows++) {
        const bigCount = Math.min(capacity, count - smallRows);
        const bigHeight = Math.max(PLAYABLE_CELL_HEIGHT, height / (bigRows + smallRows));
        const smallHeight = (height - bigRows * bigHeight) / smallRows;
        if (smallHeight < MIN_CELL_HEIGHT) break;
        const rowCounts = [...spread(bigCount, bigRows), ...spread(count - bigCount, smallRows)];
        const heights = rowCounts.map((_, row) => (row < bigRows ? bigHeight : smallHeight));
        const cells = rowsToCells(region, rowCounts, heights);
        consider(cells);

        // Variante : dans la première rangée serrée, une tuile juste assez large
        // pour être lue (avec la bande des boutons tactiles si elle tient), les
        // autres à sa droite, chacune au moins moitié moins large.
        const inRow = rowCounts[bigRows];
        if (inRow === 1) continue;
        const narrowBeside = (wide) => (width - wide) / (inRow - 1);
        const withTools = PLAYABLE_CELL_WIDTH + (touchScreen.matches ? CARD_TOOLS_SIZE : 0);
        const wide = narrowBeside(withTools) >= PLAYABLE_CELL_WIDTH / 2 ? withTools : PLAYABLE_CELL_WIDTH;
        const narrow = narrowBeside(wide);
        if (narrow >= PLAYABLE_CELL_WIDTH / 2) {
          consider(
            cells.map((cell, slot) => {
              const col = slot - bigCount;
              if (col < 0 || col >= inRow) return cell;
              return col === 0
                ? { ...cell, w: wide }
                : { ...cell, x: wide + (col - 1) * narrow, w: narrow };
            })
          );
        }
      }
    }
    return best && best.cells;
  }

  /* ---- Le solveur ---- */

  /**
   * Ramène une épingle (en pixels) dans `region` et la rend exploitable :
   *  - bornée à la région ;
   *  - agrandie à la taille minimale d'une cellule si elle est plus petite ;
   *  - "aimantée" au bord de la région dès que la marge qui reste de ce côté
   *    est plus mince que `snap` — par défaut une cellule : une telle marge ne
   *    pourrait de toute façon pas accueillir une tuile, elle ne serait que
   *    du vide. Un seuil plus grand (voir `LAYOUT_STRATEGIES`) avale aussi les
   *    marges qui ne donneraient qu'une lamelle.
   * @param {Rect} cell
   * @param {Rect} region
   * @param {{w: number, h: number}} [snap] largeur/hauteur de marge en dessous
   *   desquelles la tuile est aimantée au bord
   * @returns {Rect}
   */
  function fitPinnedCell(cell, region, snap = { w: MIN_CELL_WIDTH, h: MIN_CELL_HEIGHT }) {
    const regionRight = region.x + region.w;
    const regionBottom = region.y + region.h;

    let x0 = clampNumber(cell.x, region.x, regionRight);
    let x1 = clampNumber(cell.x + cell.w, region.x, regionRight);
    let y0 = clampNumber(cell.y, region.y, regionBottom);
    let y1 = clampNumber(cell.y + cell.h, region.y, regionBottom);

    if (x1 - x0 < MIN_CELL_WIDTH) {
      x1 = Math.min(regionRight, x0 + MIN_CELL_WIDTH);
      x0 = Math.max(region.x, x1 - MIN_CELL_WIDTH);
    }
    if (y1 - y0 < MIN_CELL_HEIGHT) {
      y1 = Math.min(regionBottom, y0 + MIN_CELL_HEIGHT);
      y0 = Math.max(region.y, y1 - MIN_CELL_HEIGHT);
    }

    if (x0 - region.x < snap.w) x0 = region.x;
    if (regionRight - x1 < snap.w) x1 = regionRight;
    if (y0 - region.y < snap.h) y0 = region.y;
    if (regionBottom - y1 < snap.h) y1 = regionBottom;

    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }

  /**
   * Les deux régions produites par une coupe de `region` selon `axis`, à la
   * coordonnée `at` : `"y"` = coupe horizontale (A en haut, B en bas), `"x"` =
   * coupe verticale (A à gauche, B à droite).
   * @param {Rect} region
   * @param {"x"|"y"} axis
   * @param {number} at
   * @returns {[Rect, Rect]}
   */
  function splitRegion(region, axis, at) {
    return axis === "y"
      ? [
          { x: region.x, y: region.y, w: region.w, h: at - region.y },
          { x: region.x, y: at, w: region.w, h: region.y + region.h - at },
        ]
      : [
          { x: region.x, y: region.y, w: at - region.x, h: region.h },
          { x: at, y: region.y, w: region.x + region.w - at, h: region.h },
        ];
  }

  /**
   * Les coupes candidates d'une région, dans l'ordre de préférence. Les
   * candidats sont les bords des épingles (une coupe y est collée à l'épingle,
   * sans la déformer), essayés d'abord à l'horizontale, de haut en bas, puis à
   * la verticale, de gauche à droite : c'est ce qui donne, pour un favori dans
   * le coin supérieur gauche, une région à sa droite puis une région en
   * dessous. Une coupe qui traverserait une épingle, ou qui laisserait moins
   * d'une cellule minimale d'un côté, n'est pas candidate.
   *
   * @param {Rect} region
   * @param {{cell: Rect}[]} pinned les épingles de la région (déjà ajustées)
   * @param {("x"|"y")[]} [axes] l'ordre dans lequel essayer les axes (voir
   *   `LAYOUT_STRATEGIES`)
   * @returns {Generator<{axis: "x"|"y", at: number, before: {cell: Rect}[],
   *   after: {cell: Rect}[], regionBefore: Rect, regionAfter: Rect}>}
   */
  function* candidateCuts(region, pinned, axes = ["y", "x"]) {
    for (const axis of axes) {
      const start = axis === "y" ? "y" : "x";
      const size = axis === "y" ? "h" : "w";
      const minSide = axis === "y" ? MIN_CELL_HEIGHT : MIN_CELL_WIDTH;
      const low = region[start] + minSide;
      const high = region[start] + region[size] - minSide;

      // Les bords des épingles, dédoublonnés (au centième de pixel), triés.
      const edges = new Set();
      pinned.forEach(({ cell }) => {
        edges.add(Math.round(cell[start] * 100) / 100);
        edges.add(Math.round((cell[start] + cell[size]) * 100) / 100);
      });

      for (const at of [...edges].sort((a, b) => a - b)) {
        if (at < low - LAYOUT_EPSILON || at > high + LAYOUT_EPSILON) continue;

        const before = pinned.filter(({ cell }) => cell[start] + cell[size] <= at + LAYOUT_EPSILON);
        const after = pinned.filter(({ cell }) => cell[start] >= at - LAYOUT_EPSILON);
        // Une épingle qui n'est d'aucun côté est traversée par la coupe.
        if (before.length + after.length !== pinned.length) continue;

        const [regionBefore, regionAfter] = splitRegion(region, axis, at);
        yield { axis, at, before, after, regionBefore, regionAfter };
      }
    }
  }

  /**
   * Combien de zones libres (donc de tuiles libres, au minimum une chacune)
   * faut-il pour remplir `region` autour des épingles `cells` ? Une région
   * sans épingle est une zone ; une région exactement remplie par une épingle
   * n'en a aucune ; sinon on suit la même première coupe que le solveur et on
   * additionne les deux côtés. Par exemple une épingle au milieu d'une bande
   * laisse une zone à sa gauche ET une à sa droite : il en faut deux, pas une
   * (c'est ce que la surface libre seule ne dit pas).
   * @param {Rect} region
   * @param {Rect[]} cells épingles de la région (en pixels)
   * @param {LayoutStrategy} strategy
   * @returns {number}
   */
  function countFreeRegions(region, cells, strategy) {
    if (cells.length === 0) return 1;
    const fitted = cells.map((cell) => fitPinnedCell(cell, region, strategy.snap));
    if (
      fitted.length === 1 &&
      fitted[0].w >= region.w - LAYOUT_EPSILON &&
      fitted[0].h >= region.h - LAYOUT_EPSILON
    ) {
      return 0;
    }
    for (const cut of candidateCuts(region, fitted.map((cell) => ({ cell })), strategy.axes)) {
      return (
        countFreeRegions(cut.regionBefore, cut.before.map((entry) => entry.cell), strategy) +
        countFreeRegions(cut.regionAfter, cut.after.map((entry) => entry.cell), strategy)
      );
    }
    return 0;
  }

  /**
   * Les répartitions possibles de `autoCount` tuiles libres entre les deux
   * côtés d'une coupe, de la meilleure à la moins bonne (au plus
   * `MAX_ALLOCATION_OPTIONS`). La meilleure est celle qui donne aux tuiles
   * des surfaces les plus proches possible d'un côté à l'autre ; les
   * suivantes ne servent que si la meilleure échoue plus bas dans la
   * récursion (voir `solveRegion()`).
   *
   * Pour chaque côté, `need` est le nombre de zones libres à remplir (voir
   * `countFreeRegions()`) :
   *  - un côté qui n'en a AUCUNE (ses épingles le remplissent) ne peut pas
   *    recevoir de tuile libre : elle n'aurait nulle part où aller ;
   *  - un côté SANS épingle doit recevoir au moins une tuile libre
   *    (contrainte dure : sinon il resterait vide) ;
   *  - un côté qui a des épingles devrait en recevoir au moins `need`, sinon
   *    une zone libre serait perdue (une épingle y serait étirée pour la
   *    combler : contrainte souple, qu'on n'écarte qu'en dernier recours, et
   *    d'autant plus fort que le manque est grand) ;
   *  - entre les répartitions restantes, on classe par rapport croissant
   *    entre la plus grande et la plus petite surface de tuile.
   *
   * @param {{need: number, free: number, pinned: boolean}} sideA le côté A :
   *   zones libres à remplir, surface libre, contient-il des épingles ?
   * @param {{need: number, free: number, pinned: boolean}} sideB idem pour B
   * @param {number} autoCount nombre de tuiles libres à répartir
   * @returns {{autosA: number, autosB: number}[]} vide si la coupe est
   *   irréalisable (pas assez de tuiles libres pour les côtés qui en exigent)
   */
  function allocationOptions(sideA, sideB, autoCount) {
    const minAutosA = sideA.pinned ? 0 : 1;
    const minAutosB = sideB.pinned ? 0 : 1;
    const maxAutosA = sideA.need === 0 ? 0 : autoCount;
    const maxAutosB = sideB.need === 0 ? 0 : autoCount;

    const options = [];
    for (let autosA = minAutosA; autosA <= Math.min(maxAutosA, autoCount - minAutosB); autosA++) {
      const autosB = autoCount - autosA;
      if (autosB > maxAutosB) continue;

      // Chaque zone libre qui reste sans tuile est un manque.
      const shortfall = Math.max(0, sideA.need - autosA) + Math.max(0, sideB.need - autosB);
      let cost = 1e9 * shortfall;

      const perTile = [];
      if (autosA > 0) perTile.push(sideA.free / autosA);
      if (autosB > 0) perTile.push(sideB.free / autosB);
      if (perTile.length === 2) {
        const smallest = Math.min(...perTile);
        cost += smallest > 0 ? Math.max(...perTile) / smallest : 1e6;
      }

      options.push({ autosA, autosB, cost });
    }
    return options.sort((a, b) => a.cost - b.cost).slice(0, MAX_ALLOCATION_OPTIONS);
  }

  /**
   * Les coupes possibles d'une région, dans l'ordre de préférence (voir
   * `candidateCuts()`), chacune avec ses répartitions des tuiles libres (voir
   * `allocationOptions()`).
   *
   * @param {Rect} region
   * @param {{index: number, cell: Rect|null}[]} entries
   * @param {LayoutStrategy} strategy
   * @returns {Generator<{axis: "x"|"y", at: number, autosA: number}>}
   */
  function* cutOptions(region, entries, strategy) {
    const pinned = entries.filter((entry) => entry.cell);
    const autoCount = entries.length - pinned.length;

    for (const cut of candidateCuts(region, pinned, strategy.axes)) {
      // Surface libre de chaque côté : celle de la sous-région moins celle des
      // épingles telles qu'elles y seront AJUSTÉES (fitPinnedCell aimante au
      // bord une épingle dont la marge est plus mince qu'une cellule : elle
      // occupe alors davantage que sa taille d'origine).
      const describe = (side, list) => {
        const cells = list.map((entry) => entry.cell);
        const occupied = cells.reduce((sum, cell) => {
          const fitted = fitPinnedCell(cell, side, strategy.snap);
          return sum + fitted.w * fitted.h;
        }, 0);
        return {
          need: countFreeRegions(side, cells, strategy),
          free: Math.max(0, side.w * side.h - occupied),
          pinned: list.length > 0,
        };
      };

      for (const option of allocationOptions(
        describe(cut.regionBefore, cut.before),
        describe(cut.regionAfter, cut.after),
        autoCount
      )) {
        yield { axis: cut.axis, at: cut.at, autosA: option.autosA };
      }
    }
  }

  /**
   * Pave `region` avec les tuiles de `entries`. Récursif : voir le bloc
   * d'en-tête de cette section pour le principe.
   *
   * Le solveur revient en arrière : la première coupe (et la première
   * répartition des tuiles libres) est essayée jusqu'au bout, et si l'une des
   * deux sous-régions ne peut pas être pavée (par exemple parce qu'on y a
   * envoyé une tuile libre alors que les épingles ajustées n'y laissent
   * aucune place), on essaie la suivante. Le nombre d'appels est borné par
   * `budget` pour qu'un cas pathologique ne puisse jamais figer la page.
   *
   * @param {Rect} region
   * @param {{index: number, cell: Rect|null}[]} entries les emplacements de
   *   cette région, dans l'ordre ; `cell` est l'épingle en pixels, ou `null`
   *   pour un emplacement libre
   * @param {{left: number}} budget nombre d'appels encore autorisés
   * @param {LayoutStrategy} strategy ordre des coupes et seuil d'aimantation
   * @returns {[number, Rect][]|null} la cellule de chaque emplacement
   *   (`[index, cellule]`), ou `null` si les épingles ne peuvent pas être
   *   respectées dans cette région
   */
  function solveRegion(region, entries, budget, strategy) {
    if (--budget.left < 0) return null;
    if (entries.length === 0) return [];
    if (entries.length === 1) {
      // Un seul emplacement : il prend toute la région (une épingle plus
      // petite est étirée, elle ne peut pas laisser de trou).
      return [[entries[0].index, region]];
    }

    if (!entries.some((entry) => entry.cell)) {
      // Aucune épingle : une grille régulière.
      return evenGridCells(region, entries.length).map((cell, i) => [entries[i].index, cell]);
    }

    const fitted = entries.map((entry) =>
      entry.cell ? { index: entry.index, cell: fitPinnedCell(entry.cell, region, strategy.snap) } : entry
    );

    for (const { axis, at, autosA } of cutOptions(region, fitted, strategy)) {
      const [regionA, regionB] = splitRegion(region, axis, at);

      // Répartition des emplacements, en conservant leur ordre : une épingle
      // va du côté où elle se trouve, les tuiles libres sont attribuées dans
      // l'ordre, `autosA` premières au côté A.
      const start = axis === "y" ? "y" : "x";
      const size = axis === "y" ? "h" : "w";
      const listA = [];
      const listB = [];
      let autosLeftForA = autosA;
      fitted.forEach((entry) => {
        if (entry.cell) {
          (entry.cell[start] + entry.cell[size] <= at + LAYOUT_EPSILON ? listA : listB).push(entry);
        } else if (autosLeftForA > 0) {
          autosLeftForA--;
          listA.push(entry);
        } else {
          listB.push(entry);
        }
      });

      const partA = solveRegion(regionA, listA, budget, strategy);
      if (!partA) continue;
      const partB = solveRegion(regionB, listB, budget, strategy);
      if (!partB) continue;
      return partA.concat(partB);
    }
    return null;
  }

  /**
   * @typedef {{axes: ("x"|"y")[], snap: {w: number, h: number}}} LayoutStrategy
   */

  /**
   * Largeur et hauteur de marge (en pixels) en dessous desquelles une tuile
   * redimensionnée avale la marge, pour qu'une tuile libre y ait une vidéo
   * d'au moins `videoWidth` pixels de large (voir `LAYOUT_STRATEGIES`). Une
   * tuile qui reçoit une vidéo de cette largeur a la hauteur correspondante
   * en 16:9 ; le seuil est plafonné à 14% de la zone, pour les petites
   * fenêtres. Jamais en dessous d'une cellule minimale.
   * @param {number} videoWidth
   * @param {number} zoneWidth
   * @returns {{w: number, h: number}}
   */
  function getSnapForVideoWidth(videoWidth, zoneWidth) {
    if (videoWidth <= 0) return { w: MIN_CELL_WIDTH, h: MIN_CELL_HEIGHT };
    const video = Math.min(videoWidth, 0.14 * zoneWidth);
    return {
      w: Math.max(MIN_CELL_WIDTH, video + GRID_GAP),
      h: Math.max(MIN_CELL_HEIGHT, video / TILE_ASPECT_RATIO + GRID_GAP),
    };
  }

  /**
   * Qualité d'une disposition pour ce qui compte à l'écran : la largeur de la
   * plus petite VIDÉO parmi les tuiles LIBRES (celles que le solveur place,
   * pas celles que l'utilisateur a tirées). La vidéo Twitch garde son format
   * 16:9 dans la tuile : une tuile très étroite ou très aplatie a beau avoir
   * une surface honnête, sa vidéo est minuscule (une lamelle de 150 × 300 px
   * n'affiche qu'une vidéo de 150 × 84). On prend donc, pour chaque tuile, la
   * largeur de la plus grande vidéo 16:9 qui y tient, et on retient la plus
   * petite. `Infinity` s'il n'y a aucune tuile libre.
   * @param {Rect[]} cells
   * @param {(Pin|null)[]} pinsBySlot
   * @param {number} width
   * @param {number} height
   * @returns {number}
   */
  function getFreeVideoQuality(cells, pinsBySlot, width, height) {
    let quality = Infinity;
    cells.forEach((cell, slot) => {
      if (pinsBySlot[slot]) return;
      const tile = cellToTile(cell, width, height);
      quality = Math.min(quality, tile.w, tile.h * TILE_ASPECT_RATIO);
    });
    return quality;
  }

  /**
   * Calcule la cellule de chaque emplacement.
   *
   * Si les épingles ne peuvent pas toutes être respectées (peu de tuiles
   * libres pour remplir l'espace autour, épingles qui se chevauchent dans un
   * stockage modifié à la main, disposition qu'un découpage en deux ne sait
   * pas produire…), on abandonne les MOINS prioritaires une à une, jusqu'à
   * trouver une disposition qui pave la zone. Jamais de trou : sans aucune
   * épingle, la disposition est toujours possible. Par défaut, la priorité est
   * l'ordre des emplacements (les favoris, aux premiers numéros, en dernier
   * abandonnés) ; `priority` la modifie, en tête les emplacements à garder
   * coûte que coûte (voir `isValidSlotCell()` : la tuile qu'on est en train de
   * tirer).
   *
   * Avec `explore`, plusieurs stratégies sont comparées (voir
   * `LAYOUT_STRATEGIES`) : on garde celle qui conserve le plus d'épingles,
   * puis celle dont la plus petite vidéo est la plus grande
   * (`getFreeVideoQuality()`). C'est ce qui évite les lamelles quand une
   * tuile est agrandie ailleurs qu'au bord. Sans `explore`, seule la première
   * stratégie est essayée : c'est la disposition par défaut d'un ou deux
   * favoris, qui garde toujours le même dessin.
   *
   * @param {(Pin|null)[]} pinsBySlot une épingle (fractions) ou `null` par
   *   emplacement, dans l'ordre des emplacements
   * @param {number} width largeur de la zone (pixels)
   * @param {number} height hauteur de la zone (pixels)
   * @param {boolean} [explore] comparer plusieurs stratégies (dispositions
   *   ajustées à la main) plutôt qu'appliquer la première
   * @param {number[]} [priority] emplacements à garder en priorité, du plus
   *   prioritaire au moins prioritaire ; les autres suivent dans l'ordre des
   *   emplacements
   * @returns {{cells: Rect[], complete: boolean, keptSlots: number[]}} une
   *   cellule par emplacement, dans le même ordre ; `complete` est `false` si
   *   des épingles ont dû être abandonnées, et `keptSlots` liste celles qui
   *   ont été respectées
   */
  function solveLayout(pinsBySlot, width, height, explore = false, priority = []) {
    let complete = true;

    // Ordre de priorité des épingles : `priority` d'abord, puis les autres
    // par numéro d'emplacement.
    const pinnedSlots = pinsBySlot.map((pin, slot) => (pin ? slot : -1)).filter((slot) => slot >= 0);
    const order = [
      ...priority.filter((slot) => pinnedSlots.includes(slot)),
      ...pinnedSlots.filter((slot) => !priority.includes(slot)),
    ];

    // Une épingle qui en chevauche une AUTRE, plus prioritaire, est abandonnée
    // d'office : deux épingles ne peuvent pas occuper la même place. (Ne
    // devrait arriver qu'avec un stockage modifié à la main : un
    // redimensionnement n'en produit jamais.)
    const kept = [];
    const cellBySlot = new Map();
    order.forEach((slot) => {
      const cell = pinToCell(pinsBySlot[slot], width, height);
      if (kept.some((other) => cellsOverlap(other, cell))) {
        complete = false;
      } else {
        kept.push(cell);
        cellBySlot.set(slot, cell);
      }
    });
    const entries = pinsBySlot.map((_, index) => ({ index, cell: cellBySlot.get(index) || null }));
    const honorable = order.filter((slot) => cellBySlot.has(slot));

    const root = { x: 0, y: 0, w: width, h: height };
    const strategies = (explore && honorable.length > 0 ? LAYOUT_STRATEGIES : LAYOUT_STRATEGIES.slice(0, 1)).map(
      (strategy) => ({
        axes: strategy.axes,
        snap: getSnapForVideoWidth(strategy.snapVideoWidth, width),
      })
    );

    let best = null;
    for (const strategy of strategies) {
      // Pour cette stratégie : la disposition qui garde le plus d'épingles
      // possible, en abandonnant d'abord les moins prioritaires.
      let attempt = null;
      for (let keep = honorable.length; keep >= 0 && !attempt; keep--) {
        const active = new Set(honorable.slice(0, keep));
        const trial = entries.map((entry) => (active.has(entry.index) ? entry : { index: entry.index, cell: null }));
        const pairs = solveRegion(root, trial, { left: SOLVER_BUDGET }, strategy);
        if (pairs) {
          const cells = new Array(pinsBySlot.length);
          pairs.forEach(([index, cell]) => {
            cells[index] = cell;
          });
          const slots = trial.map((entry) => (entry.cell ? pinsBySlot[entry.index] : null));
          attempt = { cells, keep, quality: getFreeVideoQuality(cells, slots, width, height) };
        }
      }
      if (!attempt) continue;
      if (
        !best ||
        attempt.keep > best.keep ||
        (attempt.keep === best.keep && attempt.quality > best.quality * STRATEGY_MIN_GAIN)
      ) {
        best = attempt;
      }
    }

    if (best) {
      return {
        cells: best.cells,
        complete: complete && best.keep === honorable.length,
        keptSlots: honorable.slice(0, best.keep),
      };
    }
    // Inatteignable : avec `keep = 0` (aucune épingle), `solveRegion` réussit
    // toujours. Garde-fou pour ne jamais renvoyer un tableau incomplet.
    return { cells: evenGridCells(root, pinsBySlot.length), complete: false, keptSlots: [] };
  }

  /**
   * Note de lisibilité d'une disposition : le plus petit rapport, sur toutes
   * les tuiles, entre leur taille et la taille minimale (120 × 68 px).
   * Supérieure ou égale à 1 quand toutes les tuiles sont au moins de la
   * taille minimale.
   * @param {Rect[]} cells
   * @param {number} width
   * @param {number} height
   * @returns {number}
   */
  function getLayoutScore(cells, width, height) {
    let score = Infinity;
    cells.forEach((cell) => {
      const tile = cellToTile(cell, width, height);
      score = Math.min(score, tile.w / MIN_TILE_WIDTH, tile.h / MIN_TILE_HEIGHT);
    });
    return score;
  }

  /**
   * Épingles par défaut : celles des streams mis en avant, placés en tête
   * des emplacements (voir l'en-tête de section).
   *  - deux favoris : les deux quarts supérieurs, côte à côte ;
   *  - un favori et au moins deux autres streams : le quart supérieur
   *    gauche ;
   *  - un favori et un seul autre stream : `FEATURED_SOLO_RATIO` de la
   *    largeur, sur toute la hauteur (un quart laisserait du vide autour de
   *    l'unique autre tuile, alors que la zone doit être remplie à 100%) ;
   *  - 3 streams, dont un favori au plus : le principal à gauche, les deux autres à
   *    droite, si la zone s'y prête (`getMainLeftPin()`) ;
   *  - sinon, aucun favori : aucune épingle, tout est libre.
   * Le solveur en déduit le reste : par exemple, autour du quart supérieur
   * gauche, une région à droite (un quart de la surface) et une en dessous
   * (une moitié), entre lesquelles les autres streams sont répartis au
   * prorata de leur surface.
   *
   * @param {number} featuredCount nombre de streams mis en avant (0, 1 ou 2)
   * @param {number} slotCount nombre total d'emplacements
   * @param {number} width largeur de la zone
   * @param {number} height hauteur de la zone
   * @returns {Record<number, Pin>} épingles par numéro d'emplacement
   */
  function getDefaultPins(featuredCount, slotCount, width, height) {
    if (slotCount === 3 && featuredCount < 2) {
      const main = getMainLeftPin(width, height);
      if (main) return { 0: main };
    }
    if (featuredCount === 2) {
      return {
        0: { x0: 0, y0: 0, x1: 0.5, y1: 0.5 },
        1: { x0: 0.5, y0: 0, x1: 1, y1: 0.5 },
      };
    }
    if (featuredCount === 1) {
      const othersCount = slotCount - 1;
      return othersCount === 1
        ? { 0: { x0: 0, y0: 0, x1: FEATURED_SOLO_RATIO, y1: 1 } }
        : { 0: { x0: 0, y0: 0, x1: 0.5, y1: 0.5 } };
    }
    return {};
  }

  /**
   * Avec 3 streams : l'épingle du principal, sur toute la hauteur à gauche. Il
   * prend deux tiers de la largeur, ou moins s'il le faut pour que les deux
   * autres, à droite, atteignent la taille minimale de Twitch (avec la bande des
   * boutons tactiles si elle tient).
   * @param {number} width largeur de la zone
   * @param {number} height hauteur de la zone
   * @returns {Pin|null} `null` si la zone est trop carrée, en portrait ou trop petite
   */
  function getMainLeftPin(width, height) {
    if (width < height * MAIN_LEFT_MIN_RATIO || height < 2 * PLAYABLE_CELL_HEIGHT) return null;
    const tools = touchScreen.matches ? CARD_TOOLS_SIZE : 0;
    const side = [PLAYABLE_CELL_WIDTH + tools, PLAYABLE_CELL_WIDTH]
      .map((needed) => Math.max(width / 3, needed))
      .find((candidate) => candidate <= width / 2);
    return side ? { x0: 0, y0: 0, x1: 1 - side / width, y1: 1 } : null;
  }

  /**
   * Épingles (objet emplacement -> épingle) sous forme de tableau, un
   * élément par emplacement (`null` pour un emplacement libre).
   * @param {Record<number, Pin>} pins
   * @param {number} slotCount
   * @returns {(Pin|null)[]}
   */
  function pinsToArray(pins, slotCount) {
    return Array.from({ length: slotCount }, (_, slot) => pins[slot] || null);
  }

  /**
   * Lit la taille utile (hors padding) d'un élément, ainsi que le décalage
   * du padding : les enfants en `position: absolute` sont placés depuis le
   * bord du padding, pas depuis celui de la zone utile.
   * @param {HTMLElement} element
   * @returns {{width:number, height:number, offsetX:number, offsetY:number}}
   */
  function getInnerSize(element) {
    const style = window.getComputedStyle(element);
    const paddingLeft = parseFloat(style.paddingLeft);
    const paddingTop = parseFloat(style.paddingTop);
    const paddingX = paddingLeft + parseFloat(style.paddingRight);
    const paddingY = paddingTop + parseFloat(style.paddingBottom);
    return {
      width: element.clientWidth - paddingX,
      height: element.clientHeight - paddingY,
      offsetX: paddingLeft,
      offsetY: paddingTop,
    };
  }

  /**
   * Convertit un rectangle (relatif à la zone utile) en boîte CSS en pixels
   * entiers, décalée du padding. On arrondit les BORDS et non les tailles :
   * deux tuiles voisines s'appuient alors sur les mêmes pixels de séparation,
   * sans jamais se chevaucher ni laisser de fente supplémentaire (l'écart
   * `GRID_GAP / 2` étant entier de chaque côté, l'écart reste exactement
   * `GRID_GAP` après arrondi).
   * @param {Rect} rect
   * @param {number} offsetX
   * @param {number} offsetY
   * @returns {{left:number, top:number, width:number, height:number}}
   */
  function toPixelBox(rect, offsetX, offsetY) {
    const left = Math.round(offsetX + rect.x);
    const top = Math.round(offsetY + rect.y);
    const right = Math.round(offsetX + rect.x + rect.w);
    const bottom = Math.round(offsetY + rect.y + rect.h);
    return { left, top, width: Math.max(0, right - left), height: Math.max(0, bottom - top) };
  }

  /**
   * Applique une boîte en pixels à un élément positionné en absolu.
   * @param {HTMLElement} element
   * @param {{left:number, top:number, width:number, height:number}} box
   */
  function placeBox(element, box) {
    element.style.left = `${box.left}px`;
    element.style.top = `${box.top}px`;
    element.style.width = `${box.width}px`;
    element.style.height = `${box.height}px`;
  }

  /* ---- Mémorisation des dispositions ajustées à la main ---- */

  /**
   * Dispositions figées par un redimensionnement manuel :
   * signature (voir `getLayoutSignature()`) -> épingles par numéro
   * d'emplacement. L'ordre d'insertion sert à évincer les plus anciennes
   * (voir `saveManualLayouts()`).
   * @type {Map<string, Record<number, Pin>>}
   */
  const manualLayouts = new Map();

  /**
   * Clé sous laquelle une disposition manuelle est mémorisée : le nombre de
   * favoris actifs et le nombre d'emplacements (streams visibles). Deux
   * configurations qui partagent ces deux nombres ont exactement les mêmes
   * emplacements possibles, donc les mêmes tailles s'y appliquent — quelles
   * que soient les chaînes concernées, puisque les tailles appartiennent aux
   * EMPLACEMENTS (voir l'en-tête de section). Le mode Réorganiser n'en fait
   * volontairement pas partie : il ne change ni le nombre ni la place des
   * emplacements (la zone ne contient que les tuiles des streams).
   * @param {number} featuredCount
   * @param {number} slotCount
   * @returns {string}
   */
  function getLayoutSignature(featuredCount, slotCount) {
    return `${featuredCount}:${slotCount}`;
  }

  /**
   * Signature de la disposition qu'affichent, EN CE MOMENT, les streams
   * visibles avec leurs favoris actifs : celle sous laquelle `manualLayouts`
   * mémorise leurs tailles ajustées à la main. Même règle que
   * `applyGridLayout()` : une mise en avant sans autre stream à côté d'elle
   * n'est pas active (voir `isFeatureSplitActive()`).
   * @returns {string|null} `null` s'il n'y a aucun stream visible
   */
  function getCurrentLayoutSignature() {
    const visible = getVisibleChannels();
    if (visible.length === 0) return null;
    const activeFeatured = isFeatureSplitActive(visible) ? getActiveFeaturedChannels(visible) : [];
    return getLayoutSignature(activeFeatured.length, visible.length);
  }

  /**
   * Copie profonde d'un ensemble d'épingles (numéro d'emplacement ->
   * rectangle en fractions). Indispensable quand on le passe d'un endroit à
   * un autre (disposition enregistrée <-> `manualLayouts`) : un
   * redimensionnement modifie les épingles EN PLACE, et partager le même objet
   * ferait changer la disposition enregistrée en douce, sans qu'on l'ait
   * mise à jour.
   * @param {Record<number, Pin>} pins
   * @returns {Record<number, Pin>}
   */
  function copyPins(pins) {
    const copy = {};
    Object.entries(pins).forEach(([slot, pin]) => {
      copy[slot] = { x0: pin.x0, y0: pin.y0, x1: pin.x1, y1: pin.y1 };
    });
    return copy;
  }

  /**
   * Vérifie qu'une valeur relue depuis localStorage est bien une épingle
   * exploitable : quatre fractions finies, dans la zone, formant un
   * rectangle non vide.
   * @param {unknown} pin
   * @returns {boolean}
   */
  function isValidPin(pin) {
    if (pin === null || typeof pin !== "object") return false;
    const { x0, y0, x1, y1 } = pin;
    return (
      [x0, y0, x1, y1].every((value) => typeof value === "number" && Number.isFinite(value)) &&
      x0 >= 0 &&
      y0 >= 0 &&
      x1 <= 1 &&
      y1 <= 1 &&
      x0 < x1 &&
      y0 < y1
    );
  }

  /**
   * Recharge `manualLayouts` depuis localStorage. Toute entrée invalide (clé
   * mal formée, épingle hors zone ou corrompue, numéro d'emplacement qui ne
   * correspond pas à la signature, ancien format d'une version précédente)
   * est simplement ignorée : on retombe alors sur la disposition par défaut,
   * sans jamais planter.
   */
  function loadManualLayouts() {
    manualLayouts.clear();
    try {
      const saved = localStorage.getItem(STORAGE_KEY_LAYOUTS);
      const parsed = saved ? JSON.parse(saved) : null;
      if (!parsed || typeof parsed !== "object") return;

      Object.entries(parsed).forEach(([signature, pins]) => {
        const match = /^([0-2]):(\d+)$/.exec(signature);
        if (!match || pins === null || typeof pins !== "object") return;
        const slotCount = Number(match[2]);

        const entries = Object.entries(pins);
        const valid =
          entries.length > 0 &&
          entries.every(([slot, pin]) => /^\d+$/.test(slot) && Number(slot) < slotCount && isValidPin(pin));
        if (valid) manualLayouts.set(signature, pins);
      });
    } catch (err) {
      manualLayouts.clear();
    }
  }

  /**
   * Écrit `manualLayouts` en localStorage, en ne gardant que les
   * `MAX_STORED_LAYOUTS` plus récentes (une même signature ré-enregistrée
   * repasse en fin de liste, donc "récente").
   */
  function saveManualLayouts() {
    while (manualLayouts.size > MAX_STORED_LAYOUTS) {
      manualLayouts.delete(manualLayouts.keys().next().value);
    }
    try {
      localStorage.setItem(STORAGE_KEY_LAYOUTS, JSON.stringify(Object.fromEntries(manualLayouts)));
    } catch (err) {
      console.warn("StreamWall: impossible d'écrire dans localStorage.", err);
    }
  }

  /* ---- Application de la disposition au DOM ---- */

  /**
   * Résultat du dernier `applyGridLayout()`, relu par les gestionnaires de
   * redimensionnement (voir plus bas) pour savoir sur quoi ils agissent.
   * `pins` est l'objet des épingles EN VIGUEUR : celui de `manualLayouts` si
   * la disposition est manuelle, sinon celui, par défaut, construit pour ce
   * calcul — et c'est ce même objet qu'on fige puis modifie au premier
   * redimensionnement (voir `freezeCurrentLayout()`).
   * `keptSlots` : les épingles que le solveur a réellement respectées (les
   * autres, "fantômes", ne sont plus affichées : voir `getTrialPins()`).
   * Vaut `null` tant qu'aucune disposition n'a été calculée, et quand aucun
   * stream n'est affiché.
   * @type {{signature: string, pins: Record<number, Pin>, isManual: boolean,
   *         cells: Rect[], keptSlots: number[], width: number, height: number,
   *         offsetX: number, offsetY: number,
   *         slotByChannel: Map<string, number>}|null}
   */
  let currentLayout = null;

  /**
   * Parmi les QUATRE poignées d'angle d'une tuile (toutes utilisables à la
   * souris et au doigt), celle qui est aussi atteignable au CLAVIER (Tab) :
   * l'angle qui regarde vers le CENTRE de la zone (`"br"` pour une tuile de
   * la moitié supérieure gauche, `"bl"` pour la supérieure droite, `"tr"`
   * pour l'inférieure gauche, `"tl"` pour l'inférieure droite). Une tuile ne
   * peut pas s'agrandir vers l'extérieur de la zone : c'est vers le centre
   * qu'elle grandit, donc c'est l'angle le plus utile. Les trois autres
   * poignées ont `tabindex="-1"` : les garder toutes dans l'ordre de
   * tabulation ferait quatre arrêts par tuile, pour un résultat redondant
   * (les flèches déplacent le coin dans toutes les directions).
   * @param {Rect} cell
   * @param {number} width
   * @param {number} height
   * @returns {"tl"|"tr"|"bl"|"br"}
   */
  function getKeyboardGripCorner(cell, width, height) {
    const vertical = cell.y + cell.h / 2 <= height / 2 ? "b" : "t";
    const horizontal = cell.x + cell.w / 2 <= width / 2 ? "r" : "l";
    return vertical + horizontal;
  }

  /**
   * Recalcule et applique la disposition en fonction de l'espace
   * actuellement disponible : chaque carte reçoit son rectangle en pixels
   * (`left`/`top`/`width`/`height`, en `position: absolute` dans
   * `#players-grid`).
   *
   * Les tuiles remplissent TOUJOURS 100% de la largeur et de la hauteur de
   * `#players-grid` (voir l'en-tête de section), quel que soit leur nombre :
   * aucune marge vide ne peut apparaître. Si un emplacement n'est pas
   * exactement 16:9, c'est le lecteur Twitch LUI-MÊME qui affiche
   * d'éventuelles bandes noires à l'intérieur de sa propre iframe
   * (comportement standard d'un player vidéo embarqué) — un compromis
   * largement préférable à de l'espace perdu sur toute la page.
   *
   * Déroulement :
   *  1. les épingles : la disposition manuelle mémorisée pour cette
   *     signature si elle existe, sinon celles par défaut ;
   *  2. les cellules (`solveLayout()`), donc les tuiles, puis attribution des
   *     chaînes : favoris d'abord, autres ensuite ;
   *  3. la poignée de chaque tuile atteignable au clavier, et l'état du
   *     bouton "Réinitialiser la vue" ;
   *  4. la tuile du stream principal (`is-main`), s'il y a plusieurs streams
   *     (`has-several`, qui fait apparaître les couronnes des tuiles), et la
   *     section des dispositions (disposition affichée ou modifiée, voir
   *     `updateLayoutsState()`).
   *
   * Le mode Réorganiser ne change RIEN à ce calcul : la zone ne contient que
   * les tuiles des streams (le bouton "+" qui ajoute un stream est dans le
   * menu, pas dans la zone), donc leur disposition est la même avec et sans
   * ce mode.
   *
   * Appelée après chaque changement pouvant affecter le nombre de tuiles,
   * leur ordre ou l'espace disponible : ajout/suppression de chaîne,
   * réorganisation, bascule du mode Réorganiser, du chat, mise en avant,
   * redimensionnement d'une tuile, et à chaque redimensionnement de la zone
   * (voir le ResizeObserver plus bas).
   *
   * @param {string[]} [visibleChannels] - résultat déjà calculé de
   *   `getVisibleChannels()`, à passer quand l'appelant l'a déjà sous la
   *   main (voir `renderPlayersGrid()`, qui l'a systématiquement) pour ne
   *   pas refiltrer `state.entries` une deuxième fois pour rien. Recalculé
   *   ici si omis (cas des appels déclenchés par `scheduleGridLayout()` :
   *   redimensionnement, bascule du panneau de chat, glissement d'une
   *   poignée — aucun n'a de liste sous la main).
   */
  function applyGridLayout(visibleChannels) {
    const visible = visibleChannels || getVisibleChannels();
    const activeFeatured = isFeatureSplitActive(visible) ? getActiveFeaturedChannels(visible) : [];
    const slotCount = visible.length;

    if (slotCount === 0) {
      // Aucun stream : la zone est masquée au profit du message "aucun
      // stream" (voir renderPlayersGrid()), il n'y a rien à disposer — ni
      // à réinitialiser.
      currentLayout = null;
      el.playersGrid.classList.remove("has-several");
      if (el.btnResetLayout) {
        el.btnResetLayout.hidden = !state.reorderMode;
        el.btnResetLayout.disabled = true;
      }
      updateLayoutsState(visible);
      return;
    }

    const { width, height, offsetX, offsetY } = getInnerSize(el.playersGrid);
    if (width <= 0 || height <= 0) return;

    // 1. Les épingles : celles de la disposition manuelle mémorisée pour
    // cette combinaison si elle existe, sinon celles par défaut.
    const signature = getLayoutSignature(activeFeatured.length, slotCount);
    const manual = manualLayouts.get(signature);
    const isManual = Boolean(manual);
    const pins = manual || getDefaultPins(activeFeatured.length, slotCount, width, height);

    // 2. Les cellules, puis les chaînes dans les emplacements : les favoris
    // (dans l'ordre de `state.featuredChannels`) d'abord, les autres ensuite
    // dans l'ordre d'affichage.
    // Une disposition ajustée à la main compare plusieurs stratégies pour éviter
    // les tuiles réduites à une lamelle ; la disposition par défaut garde la
    // première (voir solveLayout()).
    const solved = solveLayout(pinsToArray(pins, slotCount), width, height, isManual);
    const keptSlots = solved.keptSlots;
    let cells = solved.cells;
    // Disposition par défaut : jamais de stream principal figé faute de place et,
    // sans mise en avant, le plus de streams possible en lecture. Des tailles
    // choisies à la main, elles, sont respectées.
    if (!isManual) {
      const countPlayable = (list) => list.filter((cell) => isPlayableCell(cell, width, height)).length;
      const isMainStuck = countPlayable(cells.slice(0, 1)) === 0;
      if (isMainStuck || (activeFeatured.length === 0 && countPlayable(cells) < slotCount)) {
        const playable = getPlayableCells(width, height, slotCount);
        if (playable && (isMainStuck || countPlayable(playable) > countPlayable(cells))) cells = playable;
      }
    }
    const tiles = cells.map((cell) => cellToTile(cell, width, height));
    const channelsBySlot = [
      ...activeFeatured,
      ...visible.filter((channel) => !activeFeatured.includes(channel)),
    ];

    // 4. Le stream PRINCIPAL (celui qui a le son : le premier mis en avant,
    // sinon le premier affiché) occupe toujours l'emplacement 0 : sa tuile
    // porte `is-main` (couronne pleine), les autres un bouton "Mettre en
    // principal" (voir createPlayerCard()) — c'est aussi la tuile principale
    // d'une disposition enregistrée depuis le mur. La classe `has-several` de
    // la zone fait apparaître ces couronnes dès qu'il y a au moins deux
    // streams, disposition appliquée ou non : avec un seul stream, il n'y a
    // rien à échanger.
    el.playersGrid.classList.toggle("has-several", slotCount > 1);

    const slotByChannel = new Map();
    const cardsByChannel = new Map(
      Array.from(el.playersGrid.querySelectorAll(".player-card[data-channel]")).map((card) => [
        card.dataset.channel,
        card,
      ])
    );
    channelsBySlot.forEach((channel, slot) => {
      slotByChannel.set(channel, slot);
      const card = cardsByChannel.get(channel);
      if (!card) return;
      const box = toPixelBox(tiles[slot], offsetX, offsetY);
      placeBox(card, box);
      updateVideoInsets(card, box);
      // Ordre de tabulation et de lecture : celui des streams, pas celui du DOM
      // (une carte n'y est jamais déplacée, voir renderPlayersGrid()).
      card.style.setProperty("reading-order", String(visible.indexOf(channel)));
      card.classList.toggle("is-main", slot === 0);
      // 3. Seule la poignée qui regarde vers le centre est dans l'ordre de
      // tabulation (voir getKeyboardGripCorner()) ; on n'écrit `tabIndex`
      // que s'il change, ce calcul étant refait à chaque déplacement du
      // pointeur pendant un redimensionnement.
      const keyboardCorner = getKeyboardGripCorner(cells[slot], width, height);
      card.querySelectorAll(".player-card-resize").forEach((grip) => {
        const tabIndex = grip.dataset.corner === keyboardCorner ? 0 : -1;
        if (grip.tabIndex !== tabIndex) grip.tabIndex = tabIndex;
      });
    });
    currentLayout = { signature, pins, isManual, cells, keptSlots, width, height, offsetX, offsetY, slotByChannel };
    // Dispositions (section 11) : la disposition affichée l'est-elle encore,
    // a-t-elle été modifiée ? Recalculé à chaque fois : cocher un stream,
    // redimensionner une tuile ou changer les étoiles change la réponse.
    updateLayoutsState(visible);
    // Le stream principal a pu changer (couronne, étoile, ordre, ajout…).
    syncChatToMain(channelsBySlot[0]);

    // Le bouton n'existe qu'en mode Réorganiser (comme le redimensionnement
    // lui-même) ; inutilisable tant qu'aucune taille n'a été modifiée.
    if (el.btnResetLayout) {
      el.btnResetLayout.hidden = !state.reorderMode;
      el.btnResetLayout.disabled = !isManual;
    }
  }

  /**
   * Choisit, pour une tuile de cette taille, de quel côté de la vidéo se
   * placent les commandes qui ne doivent pas la recouvrir, sinon Twitch met le
   * lecteur en pause (voir "Lecture continue", section 6) : le côté qui laisse la
   * plus grande image 16:9, souvent celui où le lecteur a déjà une bande noire.
   *  - `grips-sides` : en mode Réorganiser, les poignées du bas sont sur les
   *    côtés de la vidéo plutôt qu'en dessous ;
   *  - `tools-right` / `tools-top` : boutons du coin, sur écran TACTILE
   *    seulement (style.css), où ils sont affichés en permanence ;
   *  - `tools-none` : cette bande ferait passer la vidéo sous la taille
   *    minimale de Twitch ; ces boutons restent alors dans le mode Réorganiser.
   * @param {HTMLElement} card
   * @param {{width: number, height: number}} box
   */
  function updateVideoInsets(card, box) {
    // Bordure de 1px de chaque côté de la carte.
    const width = box.width - 2;
    const height = box.height - 2;
    const imageWidth = (w, h) => Math.min(w, h * TILE_ASPECT_RATIO);
    const isBigEnough = (w, h) => w >= TWITCH_MIN_WIDTH && h >= TWITCH_MIN_HEIGHT;
    // Vrai si la première taille est préférable à la seconde.
    const isBetter = (a, b) =>
      isBigEnough(...a) === isBigEnough(...b) ? imageWidth(...a) > imageWidth(...b) : isBigEnough(...a);

    const reorderHeight = height - CARD_HEADER_SIZE;
    card.classList.toggle(
      "grips-sides",
      isBetter([width - 2 * CARD_GRIP_SIZE, reorderHeight], [width, reorderHeight - CARD_GRIP_SIZE])
    );

    const right = [width - CARD_TOOLS_SIZE, height];
    const top = [width, height - CARD_TOOLS_SIZE];
    const onRight = isBetter(right, top);
    card.classList.toggle("tools-right", onRight);
    card.classList.toggle("tools-top", !onRight);
    card.classList.toggle("tools-none", isBigEnough(width, height) && !isBigEnough(...(onRight ? right : top)));
  }

  /**
   * Programme un recalcul de la disposition au prochain rendu du navigateur.
   * Évite de recalculer plusieurs fois pour le même redimensionnement
   * (le ResizeObserver peut déclencher plusieurs évènements rapprochés).
   */
  let gridLayoutScheduled = false;
  function scheduleGridLayout() {
    if (gridLayoutScheduled) return;
    gridLayoutScheduled = true;
    requestAnimationFrame(() => {
      gridLayoutScheduled = false;
      applyGridLayout();
    });
  }

  /* ---- Redimensionnement par l'angle (mode Réorganiser uniquement) ---- */

  /** Les bords d'un rectangle : `{x0, y0, x1, y1}` (plus commode que `{x, y, w, h}`
   *  pour raisonner sur les bords partagés entre deux tuiles). */
  function toEdges(rect) {
    return { x0: rect.x, y0: rect.y, x1: rect.x + rect.w, y1: rect.y + rect.h };
  }

  /** Inverse de `toEdges()`. */
  function fromEdges(edges) {
    return { x: edges.x0, y: edges.y0, w: edges.x1 - edges.x0, h: edges.y1 - edges.y0 };
  }

  /** Deux rectangles (en bords) ont-ils une surface commune non nulle ? */
  function edgesOverlap(a, b) {
    return (
      Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > LAYOUT_EPSILON &&
      Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > LAYOUT_EPSILON
    );
  }

  /**
   * La plus grande partie rectangulaire de `rect` qui ne touche pas
   * `obstacle` : ce qui reste à gauche, à droite, au-dessus ou en dessous de
   * l'obstacle, en ne gardant que les parties qui restent au moins d'une
   * cellule minimale. `null` si aucune n'est assez grande (l'obstacle
   * recouvre presque tout).
   * @param {{x0: number, y0: number, x1: number, y1: number}} rect
   * @param {{x0: number, y0: number, x1: number, y1: number}} obstacle
   * @returns {{x0: number, y0: number, x1: number, y1: number}|null}
   */
  function largestRectAvoiding(rect, obstacle) {
    const area = (r) => (r.x1 - r.x0) * (r.y1 - r.y0);
    const candidates = [
      { ...rect, x1: Math.min(rect.x1, obstacle.x0) },
      { ...rect, x0: Math.max(rect.x0, obstacle.x1) },
      { ...rect, y1: Math.min(rect.y1, obstacle.y0) },
      { ...rect, y0: Math.max(rect.y0, obstacle.y1) },
    ].filter(
      (c) => c.x1 - c.x0 >= MIN_CELL_WIDTH - LAYOUT_EPSILON && c.y1 - c.y0 >= MIN_CELL_HEIGHT - LAYOUT_EPSILON
    );
    return candidates.length ? candidates.reduce((best, c) => (area(c) > area(best) ? c : best)) : null;
  }

  /**
   * Si `neighbor` COLLE un bord de la tuile redimensionnée (`before` : sa
   * cellule avant le geste), renvoie le bord du voisin qui doit suivre, avec
   * sa nouvelle valeur (le bord correspondant de `after`, la cellule voulue de
   * la tuile) ; sinon `null`.
   *
   * "Coller" = toucher un bord ET avoir tout son côté en regard contenu dans
   * celui de la tuile (un voisin plus long que la tuile ne suit pas : il n'est
   * que poussé, voir `getTrialPins()`). Les deux tuiles se comportent alors
   * comme de part et d'autre d'un séparateur : tirer le bord partagé
   * agrandit l'une ET réduit l'autre — et, dans l'autre sens, le voisin
   * reprend la place que la tuile libère au lieu de laisser un trou.
   *
   * Seul CE bord change : les trois autres restent ceux de l'épingle du
   * voisin, ce qui compte. Le voisin est repéré d'après sa cellule AFFICHÉE
   * (ce que voit l'utilisateur), mais sa cellule affichée peut avoir été
   * étirée par le solveur — par exemple jusqu'en bas de la tuile tant que la
   * bande qui les sépare est trop fine pour une tuile. Réécrire l'épingle du
   * voisin d'après sa cellule affichée y figerait cet étirement, qui
   * s'accumulerait au fil du geste.
   * @param {{x0: number, y0: number, x1: number, y1: number}} neighbor cellule affichée
   * @param {{x0: number, y0: number, x1: number, y1: number}} before
   * @param {{x0: number, y0: number, x1: number, y1: number}} after
   * @returns {{edge: "x0"|"y0"|"x1"|"y1", value: number}|null}
   */
  function glueNeighbor(neighbor, before, after) {
    const eps = LAYOUT_EPSILON;
    const inside = (a0, a1, b0, b1) => a0 >= b0 - eps && a1 <= b1 + eps;
    if (Math.abs(neighbor.x0 - before.x1) <= eps && inside(neighbor.y0, neighbor.y1, before.y0, before.y1)) {
      return { edge: "x0", value: after.x1 };
    }
    if (Math.abs(neighbor.x1 - before.x0) <= eps && inside(neighbor.y0, neighbor.y1, before.y0, before.y1)) {
      return { edge: "x1", value: after.x0 };
    }
    if (Math.abs(neighbor.y0 - before.y1) <= eps && inside(neighbor.x0, neighbor.x1, before.x0, before.x1)) {
      return { edge: "y0", value: after.y1 };
    }
    if (Math.abs(neighbor.y1 - before.y0) <= eps && inside(neighbor.x0, neighbor.x1, before.x0, before.x1)) {
      return { edge: "y1", value: after.y0 };
    }
    return null;
  }

  /**
   * Les épingles que la disposition aurait si l'emplacement `slot` occupait
   * `cell`, ou `null` si c'est impossible. Les AUTRES tuiles épinglées ne
   * sont pas des obstacles infranchissables : elles s'adaptent, dans cet
   * ordre.
   *  1. Une tuile épinglée qui COLLE un bord déplacé de la tuile le suit (voir
   *     `glueNeighbor()`). C'est ce qui permet d'élargir l'un des deux
   *     favoris, qui occupent ensemble toute la largeur : l'autre rétrécit du
   *     même côté, et reprend la place si on réduit le premier.
   *  2. Une tuile épinglée que la tuile recouvrirait quand même (elle n'est
   *     pas voisine, ou plus longue que la tuile) est POUSSÉE : elle est
   *     réduite à sa plus grande partie qui ne touche pas la tuile (voir
   *     `largestRectAvoiding()`).
   * Une tuile ainsi adaptée doit garder au moins une cellule minimale, sinon
   * la disposition est refusée : c'est la tuile qu'on tire qui s'arrête, pas
   * les autres qui disparaissent. Les épingles qui n'ont pas à bouger ne sont
   * pas réécrites. Les épingles "fantômes" (que le solveur n'a pas pu
   * respecter, voir `keptSlots`) sont oubliées.
   * @param {NonNullable<typeof currentLayout>} layout
   * @param {number} slot
   * @param {Rect} cell
   * @returns {Record<number, Pin>|null}
   */
  function getTrialPins(layout, slot, cell) {
    const { pins, cells, width, height } = layout;
    const trial = { ...pins, [slot]: cellToPin(cell, width, height) };
    const before = toEdges(cells[slot]);
    const after = toEdges(cell);

    for (const key of Object.keys(pins)) {
      const other = Number(key);
      if (other === slot) continue;

      // Une épingle que le solveur n'a pas pu respecter (elle n'est plus
      // affichée) n'est plus qu'un fantôme : elle ne doit pas bloquer un
      // nouveau redimensionnement. On l'oublie.
      if (layout.keptSlots && !layout.keptSlots.includes(other)) {
        delete trial[other];
        continue;
      }

      let rect = toEdges(pinToCell(pins[other], width, height));
      let changed = false;

      // 1. Un voisin collé au bord déplacé le suit : on repère le voisin
      // d'après sa cellule AFFICHÉE, mais on ne déplace que ce bord de son
      // ÉPINGLE (voir glueNeighbor() pour la raison).
      const glued = glueNeighbor(toEdges(cells[other]), before, after);
      if (glued && Math.abs(rect[glued.edge] - glued.value) > 1e-6) {
        rect = { ...rect, [glued.edge]: glued.value };
        changed = true;
      }

      // 2. Ce qui est encore recouvert est poussé.
      if (edgesOverlap(rect, after)) {
        rect = largestRectAvoiding(rect, after);
        if (!rect) return null;
        changed = true;
      }

      if (changed) {
        if (rect.x1 - rect.x0 < MIN_CELL_WIDTH - LAYOUT_EPSILON || rect.y1 - rect.y0 < MIN_CELL_HEIGHT - LAYOUT_EPSILON) {
          return null;
        }
        trial[other] = cellToPin(fromEdges(rect), width, height);
      }
    }
    return trial;
  }

  /**
   * Une disposition où l'emplacement `slot` occupe `cell` est-elle valable ?
   * Il faut :
   *  - que les autres tuiles épinglées puissent s'adapter (voir
   *    `getTrialPins()` : elles suivent un bord partagé ou cèdent la place,
   *    sans descendre sous la taille minimale) ;
   *  - que le solveur respecte l'épingle de CETTE tuile. Les épingles plus
   *    anciennes, elles, sont moins prioritaires : si elles ne peuvent plus
   *    toutes coexister avec elle, elles cèdent (et sont oubliées, voir
   *    `resizeSlotTo()`) plutôt que de bloquer le geste en cours ;
   *  - que toutes les tuiles restent lisibles : au moins `minScore` fois la
   *    taille minimale (voir `getLayoutScore()`). C'est ce qui empêche
   *    d'agrandir une tuile jusqu'à réduire les autres à rien.
   * @param {NonNullable<typeof currentLayout>} layout
   * @param {number} slot
   * @param {Rect} cell
   * @param {number} minScore
   * @returns {boolean}
   */
  function isValidSlotCell(layout, slot, cell, minScore) {
    const { width, height, cells } = layout;

    const trial = getTrialPins(layout, slot, cell);
    if (!trial) return false;

    const result = solveLayout(pinsToArray(trial, cells.length), width, height, true, [slot]);
    // Petite tolérance : à lisibilité égale, un arrondi ne doit pas invalider.
    return result.keptSlots.includes(slot) && getLayoutScore(result.cells, width, height) >= minScore - 1e-6;
  }

  /**
   * Point de la cellule `from` vers la cellule `to`, à la fraction `t`
   * (0 = `from`, 1 = `to`) : les quatre bords sont interpolés.
   */
  function interpolateCell(from, to, t) {
    const lerp = (a, b) => a + (b - a) * t;
    const x0 = lerp(from.x, to.x);
    const y0 = lerp(from.y, to.y);
    const x1 = lerp(from.x + from.w, to.x + to.w);
    const y1 = lerp(from.y + from.h, to.y + to.h);
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }

  /**
   * Fige la disposition affichée en disposition MANUELLE : à partir de là,
   * ses épingles (celles-là mêmes qu'on est en train de modifier) sont
   * mémorisées sous leur signature et réutilisées à chaque calcul au lieu
   * d'être reconstruites par défaut. Sans effet si elle l'est déjà. Appelée
   * seulement quand une taille change réellement — un simple clic sur une
   * poignée ne fige donc rien.
   */
  function freezeCurrentLayout() {
    if (!currentLayout || currentLayout.isManual) return;
    manualLayouts.set(currentLayout.signature, currentLayout.pins);
    currentLayout.isManual = true;
  }

  /**
   * Redimensionne l'emplacement `slot` pour que sa cellule devienne `target`,
   * ou, si `target` n'est pas valable, la plus grande cellule valable sur le
   * chemin de la cellule actuelle vers `target` (recherche par dichotomie sur
   * l'interpolation des bords) : la tuile s'arrête au dernier point possible
   * au lieu de bloquer net, même quand le pointeur a sauté au-delà. Les
   * autres tuiles épinglées s'adaptent (voir `getTrialPins()`). Ne fait rien
   * si le résultat est la cellule actuelle.
   *
   * @param {number} slot
   * @param {Rect} target cellule voulue (pixels, repère de la zone utile)
   * @param {number} minScore lisibilité minimale à respecter
   * @returns {boolean} vrai si la disposition a changé
   */
  function resizeSlotTo(slot, target, minScore) {
    const layout = currentLayout;
    if (!layout) return false;
    const current = layout.cells[slot];

    let next = target;
    if (!isValidSlotCell(layout, slot, target, minScore)) {
      let valid = 0;
      let invalid = 1;
      for (let step = 0; step < 10; step++) {
        const middle = (valid + invalid) / 2;
        if (isValidSlotCell(layout, slot, interpolateCell(current, target, middle), minScore)) {
          valid = middle;
        } else {
          invalid = middle;
        }
      }
      next = interpolateCell(current, target, valid);
    }

    const unchanged =
      Math.abs(next.x - current.x) < 1 &&
      Math.abs(next.y - current.y) < 1 &&
      Math.abs(next.w - current.w) < 1 &&
      Math.abs(next.h - current.h) < 1;
    if (unchanged) return false;

    freezeCurrentLayout();
    // Les épingles de la tuile ET celles des voisins qui l'ont suivie ou cédé
    // la place (`getTrialPins()`), moins celles que le solveur ne peut plus
    // respecter avec elle (`isValidSlotCell()`) : ces dernières deviennent des
    // tuiles libres. On écrit dans l'objet même de `layout.pins`, qui est
    // celui mémorisé par `freezeCurrentLayout()`.
    const trial = getTrialPins(layout, slot, next) || { [slot]: cellToPin(next, layout.width, layout.height) };
    const { keptSlots } = solveLayout(pinsToArray(trial, layout.cells.length), layout.width, layout.height, true, [slot]);
    Object.keys(trial).forEach((key) => {
      if (!keptSlots.includes(Number(key))) delete trial[key];
    });
    Object.keys(layout.pins).forEach((key) => delete layout.pins[key]);
    Object.assign(layout.pins, trial);
    return true;
  }

  /**
   * Cellule voulue quand le coin `corner` de la cellule `cell` est amené au
   * point `point` : le coin OPPOSÉ reste fixe, le point est borné à la zone,
   * "aimanté" aux bords de la zone à moins de `RESIZE_SNAP_DISTANCE` (pour
   * atteindre facilement toute la largeur ou toute la hauteur) et gardé à
   * distance d'au moins une cellule minimale du coin fixe.
   * @param {Rect} cell cellule actuelle
   * @param {"tl"|"tr"|"bl"|"br"} corner coin tiré
   * @param {{x: number, y: number}} point nouvelle position du coin tiré
   * @param {number} width largeur de la zone
   * @param {number} height hauteur de la zone
   * @returns {Rect}
   */
  function getCellForCorner(cell, corner, point, width, height) {
    const dragsLeft = corner.includes("l");
    const dragsTop = corner.includes("t");
    const anchorX = dragsLeft ? cell.x + cell.w : cell.x;
    const anchorY = dragsTop ? cell.y + cell.h : cell.y;

    const snap = (value, max) =>
      value < RESIZE_SNAP_DISTANCE ? 0 : value > max - RESIZE_SNAP_DISTANCE ? max : value;
    let x = snap(clampNumber(point.x, 0, width), width);
    let y = snap(clampNumber(point.y, 0, height), height);

    x = dragsLeft ? Math.min(x, anchorX - MIN_CELL_WIDTH) : Math.max(x, anchorX + MIN_CELL_WIDTH);
    y = dragsTop ? Math.min(y, anchorY - MIN_CELL_HEIGHT) : Math.max(y, anchorY + MIN_CELL_HEIGHT);
    x = clampNumber(x, 0, width);
    y = clampNumber(y, 0, height);

    return {
      x: Math.min(anchorX, x),
      y: Math.min(anchorY, y),
      w: Math.abs(x - anchorX),
      h: Math.abs(y - anchorY),
    };
  }

  /**
   * Coin (repère de la zone utile) de la cellule qu'on tire.
   * @param {Rect} cell
   * @param {"tl"|"tr"|"bl"|"br"} corner
   */
  function getCornerPoint(cell, corner) {
    return {
      x: corner.includes("l") ? cell.x : cell.x + cell.w,
      y: corner.includes("t") ? cell.y : cell.y + cell.h,
    };
  }

  /**
   * Glissement en cours : l'emplacement et le coin tirés, l'écart entre le
   * pointeur et le coin au moment de la saisie (pour que la tuile ne "saute"
   * pas sous le curseur), l'origine de la zone utile à l'écran et la
   * lisibilité minimale à respecter (voir `onGripPointerDown()`).
   * @type {{pointerId: number, slot: number, corner: string, offset: {x: number, y: number},
   *         origin: {x: number, y: number}, minScore: number, moved: boolean,
   *         grip: HTMLElement}|null}
   */
  let gripDrag = null;

  function onGripPointerDown(event) {
    // Le redimensionnement n'existe qu'en mode Réorganiser (les poignées sont
    // de toute façon masquées en CSS hors de ce mode : double garde).
    if (!state.reorderMode || event.button !== 0 || !currentLayout) return;
    const grip = event.target.closest(".player-card-resize");
    if (!grip) return;
    const slot = currentLayout.slotByChannel.get(grip.closest(".player-card").dataset.channel);
    if (slot === undefined) return;

    // Évite la sélection de texte et le glisser natif pendant le geste.
    event.preventDefault();
    // La capture du pointeur redirige tous les évènements suivants vers la
    // poignée, même quand le curseur passe au-dessus d'une iframe Twitch
    // (qui les avalerait sinon).
    grip.setPointerCapture(event.pointerId);

    const { cells, width, height, offsetX, offsetY } = currentLayout;
    const corner = grip.dataset.corner;
    const gripRect = el.playersGrid.getBoundingClientRect();
    const origin = { x: gripRect.left + offsetX, y: gripRect.top + offsetY };
    const cornerPoint = getCornerPoint(cells[slot], corner);
    gripDrag = {
      pointerId: event.pointerId,
      slot,
      corner,
      offset: { x: event.clientX - origin.x - cornerPoint.x, y: event.clientY - origin.y - cornerPoint.y },
      origin,
      // On ne demande pas mieux que la lisibilité de départ : si la
      // disposition par défaut a déjà des tuiles plus petites que le
      // minimum (beaucoup de streams sur un petit écran), on n'empire pas.
      minScore: Math.min(1, getLayoutScore(cells, width, height)),
      moved: false,
      grip,
    };
    grip.classList.add("is-active");
    // Voir style.css : neutralise les iframes pendant le geste, et impose le
    // curseur de redimensionnement partout.
    const cursorClass = corner === "br" || corner === "tl" ? "nwse" : "nesw";
    el.playersGrid.classList.add("is-resizing", `is-resizing--${cursorClass}`);
  }

  function onGripPointerMove(event) {
    if (!gripDrag || event.pointerId !== gripDrag.pointerId || !currentLayout) return;
    const { slot, corner, offset, origin, minScore } = gripDrag;
    const { cells, width, height } = currentLayout;

    const point = { x: event.clientX - origin.x - offset.x, y: event.clientY - origin.y - offset.y };
    const target = getCellForCorner(cells[slot], corner, point, width, height);
    if (resizeSlotTo(slot, target, minScore)) {
      gripDrag.moved = true;
      // Recalcul IMMÉDIAT (pas via `scheduleGridLayout()`) : `currentLayout`,
      // donc la base du déplacement suivant, reste ainsi toujours cohérent
      // avec ce qui est affiché. Le coût est négligeable (au plus quelques
      // dizaines de tuiles).
      applyGridLayout();
    }
  }

  function endGripDrag(event) {
    if (!gripDrag || event.pointerId !== gripDrag.pointerId) return;
    const { grip, moved, pointerId } = gripDrag;
    gripDrag = null;

    grip.classList.remove("is-active");
    el.playersGrid.classList.remove("is-resizing", "is-resizing--nwse", "is-resizing--nesw");
    if (grip.hasPointerCapture(pointerId)) grip.releasePointerCapture(pointerId);

    // On n'écrit qu'à la fin du geste, pas à chaque déplacement.
    if (moved) saveManualLayouts();
  }

  /**
   * Alternative clavier au glissement : les flèches déplacent le coin de la
   * tuile (droite = le coin va vers la droite, etc.) de
   * `RESIZE_KEYBOARD_STEP` de la zone ; Maj multiplie le pas par 5.
   */
  function onGripKeyDown(event) {
    if (!state.reorderMode || !currentLayout) return;
    const grip = event.target.closest(".player-card-resize");
    if (!grip) return;

    const moves = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const move = moves[event.key];
    if (!move) return;

    const slot = currentLayout.slotByChannel.get(grip.closest(".player-card").dataset.channel);
    if (slot === undefined) return;
    event.preventDefault();

    const { cells, width, height } = currentLayout;
    const corner = grip.dataset.corner;
    const step = RESIZE_KEYBOARD_STEP * (event.shiftKey ? 5 : 1);
    const from = getCornerPoint(cells[slot], corner);
    const point = { x: from.x + move[0] * step * width, y: from.y + move[1] * step * height };
    const target = getCellForCorner(cells[slot], corner, point, width, height);

    if (resizeSlotTo(slot, target, Math.min(1, getLayoutScore(cells, width, height)))) {
      saveManualLayouts();
      applyGridLayout();
    }
  }

  /**
   * Bouton "Réinitialiser la vue" (mode Réorganiser) : oublie la disposition
   * manuelle de la configuration affichée (nombre de streams et de
   * favoris) et revient à la disposition par défaut. Les dispositions
   * mémorisées pour d'AUTRES configurations ne sont pas touchées.
   * Si une disposition aux tailles ajustées était affichée, la fenêtre « + »
   * la signale alors comme modifiée : « Rétablir » la ramène.
   */
  function resetManualLayout() {
    if (!currentLayout) return;
    manualLayouts.delete(currentLayout.signature);
    saveManualLayouts();
    applyGridLayout();
  }

  /* ==========================================================================
   * 6. RENDU DES LECTEURS VIDÉO
   * ========================================================================== */

  /**
   * Bascule la mise en avant d'une chaîne : jusqu'à `MAX_FEATURED_CHANNELS`
   * (2) streams peuvent être mis en avant SIMULTANÉMENT (voir
   * `state.featuredChannels`). Cliquer sur l'étoile d'une chaîne déjà mise
   * en avant l'enlève ; en cliquer une nouvelle l'AJOUTE (ne remplace plus
   * silencieusement l'ancienne, contrairement à l'ancienne version à un
   * seul stream) tant que la limite n'est pas atteinte. Au-delà, le clic
   * est ignoré et un toast explique qu'il faut d'abord en retirer une —
   * plutôt qu'un remplacement silencieux du premier choix, qui surprendrait
   * l'utilisateur en lui faisant perdre un choix sans avertissement.
   * @param {string} channel
   */
  function toggleFeaturedChannel(channel) {
    if (state.featuredChannels.includes(channel)) {
      state.featuredChannels = state.featuredChannels.filter((ch) => ch !== channel);
    } else if (state.featuredChannels.length < MAX_FEATURED_CHANNELS) {
      state.featuredChannels = [...state.featuredChannels, channel];
    } else {
      showToast(t("toast.featuredMax", { max: MAX_FEATURED_CHANNELS }));
      return;
    }
    persistState();
    renderPlayersGrid();
  }

  /**
   * Met à jour l'apparence (icône ★/☆, aria-pressed, aria-label) du
   * bouton "mettre en avant" d'une carte. Comme jusqu'à
   * `MAX_FEATURED_CHANNELS` streams peuvent être mis en avant à la fois,
   * cette fonction est appelée pour CHAQUE carte à chaque rendu (voir
   * `renderPlayersGrid()`), afin que l'icône de chacune reflète fidèlement
   * `state.featuredChannels`.
   * @param {HTMLElement} card
   * @param {string} channel
   */
  function updateFeatureButtonUI(card, channel) {
    const button = card.querySelector(".player-card-feature");
    if (!button) return;
    const isFeatured = state.featuredChannels.includes(channel);
    button.textContent = isFeatured ? "★" : "☆";
    button.setAttribute("aria-pressed", String(isFeatured));
    button.setAttribute(
      "aria-label",
      t(isFeatured ? "card.feature.on" : "card.feature.off", { channel })
    );
  }

  /**
   * Pose sur une carte de lecteur tous ses libellés accessibles (`aria-label`)
   * dans la langue courante : barre d'en-tête, bouton de retrait, poignées de
   * redimensionnement, bouton "mettre en avant" (étoile), icônes du stream
   * principal (couronne de l'en-tête et couronne flottante), et les deux
   * exemplaires (barre d'en-tête et coin de la tuile) des boutons "Mettre en
   * principal" et "Recharger" (voir createPlayerCard()).
   * Appelée à la création de la
   * carte, puis à chaque changement de langue (voir onLanguageChange()).
   * @param {HTMLElement} card
   * @param {string} channel
   */
  function localizePlayerCard(card, channel) {
    card.querySelector(".player-card-header").setAttribute("aria-label", t("card.header", { channel }));
    card.querySelector(".player-card-remove").setAttribute("aria-label", t("card.remove", { channel }));
    card.querySelectorAll('[data-action="promote"]').forEach((button) => {
      button.setAttribute("aria-label", t("card.promote", { channel }));
      button.title = t("card.promote.title");
    });
    card.querySelectorAll('[data-action="reload"]').forEach((button) => {
      button.setAttribute("aria-label", t("card.reload", { channel }));
      button.title = t("card.reload.title");
    });
    card.querySelectorAll(".player-card-main-icon, .player-card-main-floating").forEach((icon) => {
      icon.setAttribute("aria-label", t("card.main"));
      icon.title = t("card.main");
    });
    card.querySelectorAll(".player-card-resize").forEach((grip) => {
      grip.setAttribute("aria-label", t(`card.resize.${grip.dataset.corner}`, { channel }));
    });
    updateFeatureButtonUI(card, channel);
  }

  /**
   * Icônes SVG des commandes d'une tuile, partagées par la barre d'en-tête
   * (mode Réorganiser) et le coin de la tuile (hors de ce mode) : la couronne
   * du stream principal et la flèche circulaire de "Recharger". Dessinées au
   * trait (`currentColor`) pour prendre la couleur du bouton qui les porte.
   */
  const CROWN_ICON_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"
        stroke-linecap="round" stroke-linejoin="round"><path d="M4 18h16M5 15L3.5 7l5 4L12 5l3.5 6 5-4L19 15z" /></svg>`;
  const RELOAD_ICON_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"
        stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.34-5.66L20 8.5" /><path d="M20 3.5v5h-5" /></svg>`;

  /**
   * Construit la carte DOM d'un lecteur (en-tête, boutons du coin de la
   * tuile, zone de glisser-déposer, conteneur vidéo, poignées de
   * redimensionnement) et branche tous ses évènements. Ne crée PAS encore le
   * lecteur Twitch lui-même (voir `mountPlayer`), qui dépend du SDK externe.
   *
   * Les deux commandes "Recharger" (`reloadPlayer()`) et "Mettre en
   * principal" (`promoteToMain()`) existent en DEUX exemplaires, repérés par
   * leur attribut `data-action` : dans la barre d'en-tête (mode Réorganiser,
   * où cette barre porte toutes les commandes de la tuile) et dans le coin
   * supérieur droit de la tuile (hors de ce mode, au survol du coin). Le CSS n'en
   * montre jamais qu'un à la fois.
   * @param {string} channel
   * @returns {HTMLElement}
   */
  function createPlayerCard(channel) {
    const card = document.createElement("div");
    card.className = "player-card";
    card.dataset.channel = channel;

    card.innerHTML = `
      <div class="player-card-header" tabindex="0">
        <span class="player-card-title">
          <span class="drag-handle" aria-hidden="true">✥</span>
          <span>${channel}</span>
        </span>
        <span class="player-card-actions">
          <!-- Recharger : relance le lecteur de ce seul stream (reloadPlayer()). -->
          <button class="player-card-header-btn" type="button" data-action="reload">${RELOAD_ICON_SVG}</button>
          <!-- Couronne : simple ICÔNE (pas un bouton) qui signale le stream
               PRINCIPAL — celui qui a le son et occupe l'emplacement 0 : le
               premier mis en avant, sinon le premier stream. Affichée sur sa
               seule tuile (classe is-main posée par applyGridLayout()), en
               mode Réorganiser ; c'est la tuile principale d'une
               disposition enregistrée depuis le mur. Sur les AUTRES tuiles, à la même
               place, le bouton "Mettre en principal" (promoteToMain()). -->
          <span class="player-card-main-icon" role="img">${CROWN_ICON_SVG}</span>
          <button class="player-card-header-btn player-card-header-promote" type="button" data-action="promote">${CROWN_ICON_SVG}</button>
          <!-- Étoile : met le stream en avant (voir toggleFeaturedChannel()). -->
          <button class="player-card-feature" type="button" aria-pressed="false">☆</button>
          <button class="player-card-remove" type="button">×</button>
        </span>
      </div>
      <!--
        Boutons du coin supérieur droit de la tuile, HORS mode Réorganiser
        (voir style.css), qu'une disposition soit appliquée ou non :
         - "Recharger", sur toutes les tuiles : relance le lecteur de ce seul
           stream (reloadPlayer()) ;
         - sur la tuile principale, une couronne pleine qui la signale (simple
           icône) ;
         - sur les autres, "Mettre en principal", un bouton qui échange ce
           stream avec le principal (promoteToMain()).
        Les couronnes n'apparaissent qu'à partir de deux streams (classe
        has-several de la zone). Le tout n'est visible qu'au survol de ce
        coin (attachToolsVisibility()) ou au focus clavier d'un bouton, et en
        permanence sur un écran tactile (style.css).
      -->
      <div class="player-card-tools">
        <button class="player-card-tool player-card-reload" type="button" data-action="reload">${RELOAD_ICON_SVG}</button>
        <span class="player-card-main-floating" role="img">${CROWN_ICON_SVG}</span>
        <button class="player-card-tool player-card-promote" type="button" data-action="promote">${CROWN_ICON_SVG}</button>
      </div>
      <!--
        Overlay transparent posé sur toute la tuile (voir
        .player-card-dragzone dans style.css) : permet de démarrer le
        glisser-déposer depuis n'importe quel point du lecteur (pas
        seulement la barre d'en-tête), y compris au-dessus de la vidéo,
        dont l'iframe intercepterait sinon les évènements souris.
      -->
      <div class="player-card-dragzone" aria-hidden="true"></div>
      <div class="player-card-video" id="player-video-${channel}"></div>
      <!--
        Poignées de redimensionnement, une dans CHACUN des quatre angles de
        la tuile ("data-corner" : tl = haut gauche, tr = haut droit, bl = bas
        gauche, br = bas droit). Mode Réorganiser uniquement : masquées en
        CSS sinon — voir .player-card-resize dans style.css. Tirer un coin
        agrandit ou réduit la tuile en largeur ET en hauteur d'un seul
        geste, le coin OPPOSÉ restant fixe ; les flèches du clavier
        déplacent aussi le coin d'une poignée qui a le focus. Toutes sont
        actives à la souris et au doigt ; seule celle qui regarde vers le
        centre de la zone est dans l'ordre de tabulation (tabindex 0, posé
        par applyGridLayout() via getKeyboardGripCorner()), les trois autres
        ont tabindex -1.
        Les libellés accessibles (aria-label) de la carte ne sont PAS écrits
        ici : ils dépendent de la langue et sont posés par
        localizePlayerCard().
      -->
      <div class="player-card-resize" role="button" tabindex="-1" data-corner="tl"></div>
      <div class="player-card-resize" role="button" tabindex="-1" data-corner="tr"></div>
      <div class="player-card-resize" role="button" tabindex="-1" data-corner="bl"></div>
      <div class="player-card-resize" role="button" tabindex="-1" data-corner="br"></div>
    `;

    const header = card.querySelector(".player-card-header");
    const dragZone = card.querySelector(".player-card-dragzone");
    // Deux points de départ possibles pour le glisser-déposer : la barre
    // d'en-tête (poignée + titre) et l'overlay couvrant toute la tuile.
    header.draggable = true;
    dragZone.draggable = true;
    attachDragEvents(card, [header, dragZone]);

    // Alternative clavier au glisser-déposer : les 4 flèches, quand
    // l'en-tête a le focus (voir moveChannelByKeyboard(), section 8). Ses
    // libellés (dont celui de l'en-tête, qui l'annonce) : localizePlayerCard().
    localizePlayerCard(card, channel);
    header.addEventListener("keydown", (event) => {
      const direction = ARROW_KEY_DIRECTIONS[event.key];
      if (direction === undefined) return;
      event.preventDefault();
      moveChannelByKeyboard(channel, direction);
      header.focus();
    });

    card.querySelector(".player-card-feature").addEventListener("click", () => {
      toggleFeaturedChannel(channel);
    });

    // "Mettre en principal" (couronne, dans la barre ou dans le coin de la
    // tuile) : bascule ce stream en principal (échange avec le stream
    // principal, disposition inchangée).
    card.querySelectorAll('[data-action="promote"]').forEach((button) => {
      button.addEventListener("click", () => {
        promoteToMain(channel);
      });
    });

    // "Recharger" (flèche circulaire, dans la barre ou dans le coin de la
    // tuile) : relance le lecteur de ce seul stream.
    card.querySelectorAll('[data-action="reload"]').forEach((button) => {
      button.addEventListener("click", () => {
        reloadPlayer(channel);
      });
    });

    card.querySelector(".player-card-remove").addEventListener("click", () => {
      setChannelVisibility(channel, false);
    });

    attachToolsVisibility(card.querySelector(".player-card-tools"));

    return card;
  }

  /**
   * Affiche les boutons du coin d'une tuile (classe `is-active`) quand la souris
   * y bouge, et les efface quand elle en sort ou n'y bouge plus pendant
   * `CARD_TOOLS_IDLE_DELAY` ms. `:hover` ne suffit pas : la souris sort du coin en
   * entrant dans l'iframe de Twitch, qui capte ses évènements ; si la page n'est
   * pas prévenue, elle croit le coin toujours survolé et les boutons restaient
   * affichés. Une souris oubliée dans le coin ne laisse pas non plus le stream en
   * pause ("Lecture continue").
   * @param {HTMLElement} tools
   */
  function attachToolsVisibility(tools) {
    let timer = 0;
    const hide = () => {
      clearTimeout(timer);
      tools.classList.remove("is-active");
    };
    const show = () => {
      clearTimeout(timer);
      tools.classList.add("is-active");
      timer = setTimeout(hide, CARD_TOOLS_IDLE_DELAY);
    };
    ["pointerenter", "pointermove", "pointerdown"].forEach((type) => tools.addEventListener(type, show));
    tools.addEventListener("pointerleave", hide);
  }

  /**
   * Crée le lecteur Twitch pour une chaîne, une fois le SDK prêt.
   *
   * Par défaut, seul le stream principal démarre avec le son : avec deux
   * streams mis en avant, on n'entend que le premier. Le principal est cherché
   * à la CRÉATION du lecteur : il a pu changer pendant que le SDK chargeait.
   * @param {string} channel
   * @param {boolean} [startsMuted] - son imposé par `reloadPlayer()`
   */
  function mountPlayer(channel, startsMuted) {
    whenTwitchReady(() => {
      if (state.players.has(channel)) return;

      const containerId = `player-video-${channel}`;
      if (!document.getElementById(containerId)) return;

      const muted = startsMuted === undefined ? channel !== getMainChannel() : startsMuted;
      const player = new window.Twitch.Player(containerId, {
        channel: channel,
        parent: [getParentDomain()],
        width: "100%",
        height: "100%",
        autoplay: true,
        muted,
      });

      state.players.set(channel, player);
      watchPlayer(channel, player, document.getElementById(containerId), muted);
    });
  }

  function unmountPlayer(channel) {
    const player = state.players.get(channel);
    if (player && typeof player.destroy === "function") {
      try {
        player.destroy();
      } catch (err) {
        // Certaines versions du SDK n'exposent pas destroy() ; on ignore.
      }
    }
    state.players.delete(channel);
    unwatchPlayer(channel);
  }

  /* ---- Lecture continue ----
   *
   * Twitch met en pause un lecteur démarré AUTOMATIQUEMENT (pas par un clic
   * dans le lecteur) dès que :
   *  - un élément de la page le recouvre, même en partie et même transparent
   *    (sauf `opacity: 0`), ou qu'un de ses parents est semi-transparent ;
   *  - il mesure moins de 300 × 150 px ;
   *  - moins de la moitié en est visible ;
   *  - l'onglet passe en arrière-plan.
   * Il ne reprend pas tout seul ensuite. Au repos et en mode Réorganiser, rien
   * ne recouvre donc les vidéos (`updateVideoInsets()`, style.css). Le reste —
   * une fenêtre, le menu ou un message posé sur le mur, un bouton de tuile
   * affiché, une tuile trop petite, un autre onglet — les met en pause : ce qui
   * suit les relance dès qu'elles sont de nouveau bien visibles, mais jamais un
   * lecteur que l'utilisateur a mis en pause.
   *
   * Une pause n'est attribuée à Twitch (`isAutoPause()`) que si elle tombe
   * pendant que le lecteur ne remplit pas ses conditions, à quelques centaines
   * de millisecondes près, et jamais juste après un clic dans le lecteur. Après
   * `RESUME_MAX_ATTEMPTS` essais sans succès (chaîne réservée à un public
   * averti, par exemple), la reprise est abandonnée jusqu'à la pause suivante.
   */

  /** Écart maximal (ms) entre le moment où un lecteur cesse d'être bien visible
   *  et sa mise en pause pour l'attribuer à Twitch, qui vérifie une fois par
   *  seconde. */
  const AUTO_PAUSE_WINDOW = 1800;
  /** Marge (ms) AVANT ce moment : Twitch, qui observe le lecteur depuis son
   *  iframe, peut le voir masqué un peu avant la page (`delay: 100` de
   *  `playerVisibilityObserver`). */
  const AUTO_PAUSE_LEAD = 500;
  /** Marge (ms) APRÈS que le lecteur est redevenu bien visible : une pause
   *  décidée par Twitch juste avant peut arriver un peu après. Plus tard, elle
   *  vient de l'utilisateur. */
  const AUTO_PAUSE_GRACE = 500;
  /** Une pause à moins de ce délai (ms) d'un clic dans le lecteur vient de
   *  l'utilisateur (voir l'écouteur `blur` plus bas). */
  const USER_PAUSE_DELAY = 2000;
  /** Délai (ms) avant chaque essai de reprise : Twitch doit d'abord constater
   *  que le lecteur est de nouveau visible. */
  const RESUME_DELAY = 1200;
  const RESUME_MAX_ATTEMPTS = 5;

  /**
   * Suivi de chaque lecteur : conteneur observé, visibilité (`covered`),
   * `blocked` (ne remplit plus les conditions de Twitch), depuis quand et
   * jusqu'à quand (`blockedAt`, `unblockedAt`), date de la pause en cours
   * (`-Infinity` s'il n'y en a pas, ou si elle a été abandonnée) et du dernier
   * clic dans le lecteur, `autoPaused` si cette pause vient de Twitch et
   * `attemptsLeft`, les essais de reprise qui restent. `ready` et `muted` servent
   * au son pendant le chargement (voir `isPlayerMuted()`).
   * @type {Map<string, {player: object, container: HTMLElement, covered: boolean, blocked: boolean,
   *   blockedAt: number, unblockedAt: number, pausedAt: number, clickedAt: number, autoPaused: boolean,
   *   attemptsLeft: number, timer: number, ready: boolean, muted: boolean}>}
   */
  const playerWatches = new Map();

  const playerVisibilityObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const watch = findWatch(entry.target);
        if (!watch) return;
        // `isVisible` n'existe que dans les navigateurs basés sur Chromium, les
        // seuls où Twitch détecte un recouvrement.
        watch.covered = entry.isVisible === false || entry.intersectionRatio < 0.5;
        updateWatch(watch);
      });
    },
    { threshold: [0, 0.5, 1], trackVisibility: true, delay: 100 }
  );

  const playerSizeObserver = new ResizeObserver((entries) => {
    entries.forEach((entry) => {
      const watch = findWatch(entry.target);
      if (watch) updateWatch(watch);
    });
  });

  document.addEventListener("visibilitychange", () => playerWatches.forEach(updateWatch));

  /*
   * Clic dans un lecteur : le focus passe dans son iframe, la page reçoit `blur`
   * mais garde le focus de la fenêtre (`document.hasFocus()`, faux si c'est la
   * fenêtre entière qui l'a perdu). Une pause qui suit ce clic vient de
   * l'utilisateur (`isAutoPause()`). Seul le PREMIER clic dans un lecteur est vu
   * ainsi (les suivants ne déplacent plus le focus) : les marges de temps
   * d'`isAutoPause()` couvrent le reste.
   */
  window.addEventListener("blur", () => {
    // `activeElement` n'est à jour qu'après l'évènement dans certains navigateurs.
    setTimeout(() => {
      const frame = document.activeElement;
      if (!document.hasFocus() || !frame || frame.tagName !== "IFRAME") return;
      playerWatches.forEach((watch) => {
        if (watch.container.contains(frame)) watch.clickedAt = performance.now();
      });
    }, 0);
  });

  function findWatch(container) {
    return Array.from(playerWatches.values()).find((watch) => watch.container === container);
  }

  function watchPlayer(channel, player, container, startsMuted) {
    const watch = {
      player,
      container,
      covered: false,
      blocked: false,
      blockedAt: -Infinity,
      unblockedAt: -Infinity,
      pausedAt: -Infinity,
      clickedAt: -Infinity,
      autoPaused: false,
      attemptsLeft: 0,
      timer: 0,
      ready: false,
      muted: startsMuted,
    };
    playerWatches.set(channel, watch);
    player.addEventListener(window.Twitch.Player.READY, () => {
      if (watch.ready) return;
      watch.ready = true;
      // Seulement si le son a changé de stream pendant le chargement.
      if (watch.muted !== startsMuted) player.setMuted(watch.muted);
    });
    player.addEventListener(window.Twitch.Player.PAUSE, () => {
      // Nouvelle pause : à attribuer de nouveau (updateWatch()).
      watch.pausedAt = performance.now();
      watch.autoPaused = false;
      updateWatch(watch);
    });
    player.addEventListener(window.Twitch.Player.PLAYING, () => {
      watch.pausedAt = -Infinity;
      watch.autoPaused = false;
      clearTimeout(watch.timer);
    });
    // Le lecteur annonce lui-même si sa chaîne est en direct : OFFLINE juste
    // après le chargement d'une chaîne hors ligne, ou quand son live se
    // termine ; ONLINE pour une chaîne en direct (constaté avec le SDK en
    // décembre 2026). "Enlever les streams hors ligne" s'en sert (section 10,
    // `notePlayerLiveStatus()`). Un lecteur remplacé entre-temps (Recharger)
    // n'a plus voix au chapitre.
    const { ONLINE, OFFLINE } = window.Twitch.Player;
    if (ONLINE && OFFLINE) {
      player.addEventListener(ONLINE, () => {
        if (playerWatches.get(channel) === watch) notePlayerLiveStatus(channel, true);
      });
      player.addEventListener(OFFLINE, () => {
        if (playerWatches.get(channel) === watch) notePlayerLiveStatus(channel, false);
      });
    }
    playerVisibilityObserver.observe(container);
    playerSizeObserver.observe(container);
  }

  function unwatchPlayer(channel) {
    const watch = playerWatches.get(channel);
    if (!watch) return;
    clearTimeout(watch.timer);
    playerVisibilityObserver.unobserve(watch.container);
    playerSizeObserver.unobserve(watch.container);
    playerWatches.delete(channel);
    // Ce que ce lecteur avait annoncé (en direct / hors ligne) ne vaut plus :
    // un nouveau lecteur annoncera à nouveau.
    playerLiveStatuses.delete(channel);
  }

  /**
   * Met à jour l'état d'un lecteur suivi, et programme sa reprise si Twitch
   * l'avait mis en pause et que plus rien ne s'y oppose.
   *
   * Le nombre d'essais n'est fixé qu'au moment où la pause est attribuée à
   * Twitch : les appels suivants (redimensionnement, visibilité…) décalent le
   * prochain essai sans en redonner.
   */
  function updateWatch(watch) {
    const blocked =
      document.hidden ||
      watch.covered ||
      watch.container.clientWidth < TWITCH_MIN_WIDTH ||
      watch.container.clientHeight < TWITCH_MIN_HEIGHT;
    if (blocked !== watch.blocked) {
      watch.blocked = blocked;
      if (blocked) watch.blockedAt = performance.now();
      else watch.unblockedAt = performance.now();
    }
    // Une pause pas encore attribuée à Twitch peut l'être maintenant : Twitch a
    // pu la décider avant que la page voie le lecteur masqué.
    if (!watch.autoPaused && isAutoPause(watch)) {
      watch.autoPaused = true;
      watch.attemptsLeft = RESUME_MAX_ATTEMPTS;
    }

    clearTimeout(watch.timer);
    if (watch.autoPaused && !blocked) scheduleResume(watch);
  }

  /**
   * La pause en cours vient-elle de Twitch ? Oui si elle est tombée peu après
   * que le lecteur a cessé de remplir ses conditions (`AUTO_PAUSE_WINDOW`, ou
   * juste avant, `AUTO_PAUSE_LEAD`) et AVANT qu'il les remplisse de nouveau, à
   * `AUTO_PAUSE_GRACE` près : Twitch ne met en pause qu'un lecteur qu'il voit
   * masqué. Jamais juste après un clic dans le lecteur.
   * @returns {boolean}
   */
  function isAutoPause(watch) {
    const { pausedAt, blockedAt } = watch;
    if (pausedAt === -Infinity) return false;
    if (Math.abs(pausedAt - watch.clickedAt) < USER_PAUSE_DELAY) return false;
    if (pausedAt < blockedAt - AUTO_PAUSE_LEAD || pausedAt > blockedAt + AUTO_PAUSE_WINDOW) return false;
    return watch.blocked || pausedAt <= watch.unblockedAt + AUTO_PAUSE_GRACE;
  }

  function scheduleResume(watch) {
    watch.timer = setTimeout(() => {
      if (watch.attemptsLeft === 0) {
        // Abandon : cette pause est oubliée (plus rien ne la relancera), la
        // prochaine aura de nouveau droit à ses essais.
        watch.autoPaused = false;
        watch.pausedAt = -Infinity;
        return;
      }
      watch.attemptsLeft--;
      watch.player.play();
      // L'évènement PLAYING annule l'essai suivant.
      scheduleResume(watch);
    }, RESUME_DELAY);
  }

  /**
   * Bouton "Recharger" d'une tuile : détruit puis recrée le lecteur Twitch de
   * CE SEUL stream — utile quand une vidéo est figée, en erreur ou très en
   * retard sur le direct —, sans toucher aux autres lecteurs, à la disposition
   * ni à l'ordre des streams.
   *
   * Le conteneur vidéo est remplacé par une copie VIDE (même `id`) plutôt que
   * réutilisé : toutes les versions du SDK n'exposent pas `destroy()` (voir
   * `unmountPlayer()`), et le nouveau lecteur s'ajouterait alors à côté de
   * l'ancienne iframe. Retirer l'ancien conteneur du document décharge cette
   * iframe à coup sûr.
   *
   * Le son est conservé : un lecteur qui avait le son le retrouve, un lecteur
   * coupé reste coupé. Sans lecteur (SDK jamais chargé), on applique la règle du
   * premier affichage : seul le stream principal a le son.
   * @param {string} channel
   */
  function reloadPlayer(channel) {
    const card = el.playersGrid.querySelector(`.player-card[data-channel="${CSS.escape(channel)}"]`);
    const video = card && card.querySelector(".player-card-video");
    if (!video) return;

    const startsMuted = state.players.has(channel) ? isPlayerMuted(channel) : undefined;
    unmountPlayer(channel);
    video.replaceWith(video.cloneNode(false));
    mountPlayer(channel, startsMuted);
  }

  /**
   * Indique si un stream est coupé ; sans lecteur, il l'est. Tant qu'un lecteur
   * charge (avant READY), le SDK Twitch répond toujours « pas coupé » et ignore
   * `setMuted()` : on s'en remet alors au son voulu, `watch.muted`, appliqué
   * quand le lecteur est prêt (`watchPlayer()`).
   * @param {string} channel
   * @returns {boolean}
   */
  function isPlayerMuted(channel) {
    const watch = playerWatches.get(channel);
    if (!watch) return true;
    return watch.ready ? watch.player.getMuted() : watch.muted;
  }

  /** Coupe ou remet le son d'un stream, même si son lecteur charge encore. */
  function setPlayerMuted(channel, muted) {
    const watch = playerWatches.get(channel);
    if (!watch) return;
    if (watch.ready) watch.player.setMuted(muted);
    else watch.muted = muted;
  }

  /**
   * Donne le son au stream qu'on vient de basculer en principal
   * (`promoteToMain()`) : son lecteur est TOUJOURS remis en son, et celui de
   * l'ancien principal est coupé — s'il avait le son, il le perd ; s'il était
   * déjà coupé, il le reste. On n'écoute donc jamais deux streams à la fois
   * après un clic sur la couronne, et recliquer sur la couronne de l'ancien
   * principal fait l'inverse.
   *
   * Jusqu'à la v1.3.1, les deux lecteurs ÉCHANGEAIENT leur état : si le
   * principal avait été coupé à la main, le stream promu restait muet.
   * @param {string} promoted le stream qui devient principal
   * @param {string} previousMain l'ancien principal
   */
  function givePromotedStreamAudio(promoted, previousMain) {
    setPlayerMuted(previousMain, true);
    setPlayerMuted(promoted, false);
  }

  /**
   * "Mettre en principal" (couronne d'une tuile : dans son coin au survol, ou
   * dans sa barre en mode Réorganiser), qu'une disposition soit appliquée ou
   * non : ÉCHANGE ce stream avec le stream PRINCIPAL, celui de
   * l'emplacement 0 (le premier mis en avant, sinon le premier affiché : voir
   * `applyGridLayout()`). Chacun prend la tuile de l'autre, la disposition ne
   * bouge pas (les tailles appartiennent aux emplacements, voir
   * `swapChannels()`), et le stream promu prend le son, l'ancien principal
   * étant coupé (`givePromotedStreamAudio()`). Les autres streams restent à leur place, et aucune
   * vidéo n'est rechargée.
   *
   * Avec une mise en avant active, ce sont les étoiles qui donnent les
   * premiers emplacements (dans l'ordre de `state.featuredChannels`) : l'étoile
   * du principal passe donc au stream promu. Deux favoris échangent leur rang ;
   * un stream sans étoile prend celle du principal, qui la perd et va dans la
   * tuile que le stream promu vient de quitter. Le nombre de favoris ne change
   * pas, donc la disposition (et ses tailles ajustées à la main, mémorisées
   * par nombre de favoris) non plus.
   * @param {string} channel
   */
  function promoteToMain(channel) {
    const visible = getVisibleChannels();
    const activeFeatured = isFeatureSplitActive(visible) ? getActiveFeaturedChannels(visible) : [];
    const main = getMainChannel();
    if (!main || main === channel || !visible.includes(channel)) return;

    if (activeFeatured.length > 0) {
      state.featuredChannels = state.featuredChannels.map((featured) => {
        if (featured === main) return channel;
        if (featured === channel) return main;
        return featured;
      });
    }
    givePromotedStreamAudio(channel, main);
    // Échange aussi l'ordre d'affichage : sans mise en avant, c'est lui qui
    // donne les emplacements ; avec, il met l'ancien principal, parmi les
    // streams sans étoile, exactement à la place du stream promu. Redessine la
    // disposition et enregistre (étoiles comprises).
    swapChannels(channel, main);
    if (activeFeatured.length > 0) {
      [channel, main].forEach((name) => {
        const card = el.playersGrid.querySelector(`.player-card[data-channel="${CSS.escape(name)}"]`);
        if (card) updateFeatureButtonUI(card, name);
      });
    }
  }

  /**
   * Redessine la zone de lecteurs pour correspondre aux chaînes
   * actuellement visibles, et recalcule la disposition (position et taille
   * de chaque tuile) via `applyGridLayout`.
   *
   * Toutes les cartes restent dans le MÊME conteneur (`#players-grid`), et une
   * carte n'y est JAMAIS déplacée : `applyGridLayout()` pose le rectangle de
   * chacune (`position: absolute`), l'ordre du DOM ne décide donc de rien à
   * l'écran. Déplacer une iframe la recharge (`insertBefore()`) ou, même avec
   * `moveBefore()`, la rend invisible un instant, ce qui suffit à Twitch pour
   * mettre le lecteur en pause ("Lecture continue"). L'ordre de tabulation et
   * de lecture suit l'ordre affiché grâce à `reading-order`, là où le
   * navigateur le connaît (voir `applyGridLayout()`).
   */
  function renderPlayersGrid() {
    const visible = getVisibleChannels();
    const main = getMainChannel();

    const existingCards = new Map(
      Array.from(el.playersGrid.children)
        .filter((node) => node.dataset && node.dataset.channel)
        .map((card) => [card.dataset.channel, card])
    );

    let isSoundRemoved = false;
    existingCards.forEach((card, channel) => {
      if (!visible.includes(channel)) {
        if (!isPlayerMuted(channel)) isSoundRemoved = true;
        card.remove();
        unmountPlayer(channel);
      }
    });

    // Le stream retiré avait le son : le principal le prend, sauf si un autre
    // stream affiché l'a déjà. Si tout était coupé, tout le reste.
    if (isSoundRemoved && visible.every(isPlayerMuted)) setPlayerMuted(main, false);
    // Un nouveau principal (disposition appliquée) démarre avec le son : on coupe
    // les streams déjà affichés, pour ne pas en entendre deux à la fois.
    if (!state.players.has(main)) visible.forEach((channel) => setPlayerMuted(channel, true));

    visible.forEach((channel) => {
      let card = existingCards.get(channel);
      if (!card) {
        card = createPlayerCard(channel);
        el.playersGrid.append(card);
      }
      updateFeatureButtonUI(card, channel);
      mountPlayer(channel);
    });

    // Bascule entre la zone de lecteurs et le message "aucun stream", dans
    // les DEUX modes (Réorganiser ou non) : ajouter un stream passe par le
    // bouton "+" du menu (toujours affiché) ou par celui du message, donc la
    // zone n'a plus à rester affichée sans lecteur pour porter une tuile
    // d'ajout.
    const hasChannels = visible.length > 0;
    el.emptyState.hidden = hasChannels;
    // On ne s'appuie pas sur l'attribut `hidden` seul pour la zone, car
    // elle a un `display` explicite dans le CSS, ce qui prime sur `hidden`.
    el.playersGrid.style.display = hasChannels ? "block" : "none";
    // Appelée même sans stream : applyGridLayout() remet alors à zéro l'état
    // du bouton "Réinitialiser la vue" (sinon il resterait actif pour une
    // disposition qui n'existe plus). `visible` est réutilisé tel quel :
    // évite à applyGridLayout() de refiltrer `state.entries` une troisième
    // fois pour ce même rendu (une première fois ci-dessus, une deuxième
    // dans isFeatureSplitActive() ci-dessus, déjà réutilisée grâce au
    // paramètre de cette dernière).
    applyGridLayout(visible);
  }

  /**
   * Applique la classe CSS qui active/désactive le mode "Réorganiser" et
   * affiche le bouton "Terminer" du menu dans ce mode seulement. Redessine
   * ensuite la zone : les en-têtes, les poignées de redimensionnement et le
   * bouton "Réinitialiser la vue" du menu apparaissent ou disparaissent,
   * sans changer la place ni la taille d'aucune tuile.
   *
   * Les boutons propres à ce mode sont à GAUCHE du menu, aligné à droite : les
   * autres ne bougent pas. Si le menu défile (écran très étroit), on garde pour
   * cela la même distance à sa fin.
   */
  function updateReorderModeUI() {
    const menu = el.btnFinishReorder.parentElement;
    const distanceToEnd = menu.scrollWidth - menu.clientWidth - menu.scrollLeft;
    el.playersGrid.classList.toggle("reorder-mode", state.reorderMode);
    el.btnFinishReorder.hidden = !state.reorderMode;
    renderPlayersGrid();
    menu.scrollLeft = menu.scrollWidth - menu.clientWidth - distanceToEnd;
  }

  /**
   * "Terminer" (menu, mode Réorganiser) : revient au mur seul. Le bouton
   * disparaît avec le mode : le focus va au bouton "+", d'où l'on revient
   * dans ce mode ("Réorganiser le mur", rubrique Dispositions).
   */
  function exitReorderMode() {
    if (!state.reorderMode) return;
    state.reorderMode = false;
    updateReorderModeUI();
    persistState();
    el.btnAdd.focus();
  }

  /* ==========================================================================
   * 7. GLISSER-DÉPOSER (DRAG AND DROP) POUR RÉORGANISER LES LECTEURS
   * ========================================================================== */

  /**
   * Attache les évènements de glisser-déposer natif HTML5 à une carte de
   * lecteur.
   * @param {HTMLElement} card - la carte `.player-card` (cible du drop,
   *   et élément dont on bascule les classes `dragging`/`drag-over`).
   * @param {HTMLElement[]} handles - les éléments depuis lesquels le
   *   glisser-déposer peut être démarré (`draggable="true"`). Il y en a
   *   deux : l'en-tête (barre du haut) et l'overlay `.player-card-dragzone`
   *   qui couvre toute la tuile, pour pouvoir démarrer le drag depuis la
   *   vidéo elle-même et pas seulement depuis la barre supérieure.
   */
  function attachDragEvents(card, handles) {
    handles.forEach((handle) => {
      handle.addEventListener("dragstart", (event) => {
        state.dragSourceChannel = card.dataset.channel;
        card.classList.add("dragging");
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", card.dataset.channel);
      });

      handle.addEventListener("dragend", () => {
        card.classList.remove("dragging");
        state.dragSourceChannel = null;
        // Cherché dans #players-grid plutôt que tout `document` : toutes
        // les `.player-card` y vivent de toute façon, inutile de faire
        // parcourir au moteur de sélection le reste de la page.
        el.playersGrid
          .querySelectorAll(".player-card.drag-over")
          .forEach((c) => c.classList.remove("drag-over"));
      });
    });

    // Le survol et le dépôt, eux, sont écoutés sur la carte entière (ils
    // s'appliquent quel que soit le handle qui a démarré le glisser, et
    // remontent naturellement jusqu'à `card` par bouillonnement des
    // évènements natifs de drag and drop).
    card.addEventListener("dragover", (event) => {
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
      if (card.dataset.channel !== state.dragSourceChannel) {
        card.classList.add("drag-over");
      }
    });

    card.addEventListener("dragleave", () => {
      card.classList.remove("drag-over");
    });

    card.addEventListener("drop", (event) => {
      event.preventDefault();
      card.classList.remove("drag-over");

      const sourceChannel = state.dragSourceChannel;
      const targetChannel = card.dataset.channel;
      if (!sourceChannel || sourceChannel === targetChannel) return;

      reorderChannels(sourceChannel, targetChannel);
    });
  }

  /**
   * Déplace `sourceChannel` à la position de `targetChannel` dans
   * `state.entries` (sans toucher au DOM, voir `renderPlayersGrid()` : aucune
   * vidéo n'est interrompue), puis recalcule la disposition : l'emplacement d'une tuile dépend de sa position dans
   * l'ordre des chaînes visibles (les streams mis en avant mis à part, voir
   * `applyGridLayout()`), donc les deux chaînes échangent leurs
   * emplacements. Les TAILLES, elles, restent celles des emplacements
   * (les épingles ne sont pas touchées, voir l'en-tête de la section 5) : le
   * nombre de tuiles ne change pas, une disposition ajustée à la main reste
   * donc valable telle quelle.
   * @param {string} sourceChannel
   * @param {string} targetChannel
   */
  function reorderChannels(sourceChannel, targetChannel) {
    const fromIndex = state.entries.findIndex((e) => e.name === sourceChannel);
    const toIndex = state.entries.findIndex((e) => e.name === targetChannel);
    if (fromIndex === -1 || toIndex === -1) return;

    const [moved] = state.entries.splice(fromIndex, 1);
    state.entries.splice(toIndex, 0, moved);

    applyGridLayout();
    writeChannelsToHash();
    persistState();
  }

  /**
   * ÉCHANGE les places de deux chaînes dans l'ordre d'affichage
   * (`state.entries`) : chacune prend exactement la position
   * de l'autre, les autres chaînes ne bougent pas — contrairement à
   * `reorderChannels()`, qui insère la chaîne déplacée et décale celles qui
   * sont entre les deux. Les tailles appartenant aux EMPLACEMENTS (section 5),
   * les deux streams échangent donc leurs tuiles, et la disposition reste
   * identique. Utilisé par "Mettre en principal" (couronne d'une tuile, voir
   * `promoteToMain()`).
   * @param {string} channelA
   * @param {string} channelB
   */
  function swapChannels(channelA, channelB) {
    const indexA = state.entries.findIndex((e) => e.name === channelA);
    const indexB = state.entries.findIndex((e) => e.name === channelB);
    if (indexA === -1 || indexB === -1 || indexA === indexB) return;

    [state.entries[indexA], state.entries[indexB]] = [state.entries[indexB], state.entries[indexA]];

    applyGridLayout();
    writeChannelsToHash();
    persistState();
  }

  /**
   * Correspondance touche flèche -> direction de déplacement, pour
   * `moveChannelByKeyboard()`. Les 4 flèches sont utilisables : la grille
   * étant réordonnée sur un seul axe (l'ordre linéaire de `state.entries`,
   * pas une position 2D ligne/colonne — le nombre de colonnes changeant
   * dynamiquement avec la taille de la fenêtre, une notion de "case du
   * dessus"/"case de droite" ne serait pas stable), haut et gauche
   * avancent la chaîne d'un cran (comme un glisser-déposer vers le
   * lecteur précédent), bas et droite la reculent d'un cran.
   * @type {Record<string, -1|1>}
   */
  const ARROW_KEY_DIRECTIONS = {
    ArrowUp: -1,
    ArrowLeft: -1,
    ArrowDown: 1,
    ArrowRight: 1,
  };

  /**
   * Alternative clavier au glisser-déposer : déplace une chaîne d'un cran
   * dans l'ordre des chaînes VISIBLES (les 4 flèches sur l'en-tête d'un
   * lecteur en mode Réorganiser, voir `createPlayerCard` et
   * `ARROW_KEY_DIRECTIONS`). Ne fait rien si la chaîne est déjà en butée
   * (première/dernière position) : mêmes garde-fous que le
   * glisser-déposer, réutilise `reorderChannels()`.
   * @param {string} channel
   * @param {-1|1} direction -1 = vers le début (plus tôt), 1 = vers la fin
   */
  function moveChannelByKeyboard(channel, direction) {
    const visible = getVisibleChannels();
    const index = visible.indexOf(channel);
    const targetIndex = index + direction;
    if (index === -1 || targetIndex < 0 || targetIndex >= visible.length) return;

    reorderChannels(channel, visible[targetIndex]);
  }

  /* ==========================================================================
   * 8. GESTION DU CHAT
   * ========================================================================== */

  function renderChatSelect() {
    const visible = getVisibleChannels();
    el.chatSelect.innerHTML = "";
    visible.forEach((channel) => {
      const option = document.createElement("option");
      option.value = channel;
      option.textContent = channel;
      el.chatSelect.appendChild(option);
    });

    if (!visible.includes(state.chatChannel)) {
      state.chatChannel = visible[0] || null;
    }
    if (state.chatChannel) {
      el.chatSelect.value = state.chatChannel;
    }
  }

  /**
   * Construit l'URL de l'iframe d'embed de chat Twitch pour une chaîne.
   *
   * Contrairement à la vidéo (`Twitch.Player`), le SDK officiel
   * `embed/v1.js` n'expose PAS de constructeur JS pour un chat autonome
   * (il n'existe pas de `Twitch.Chat` dans l'API — seuls `Twitch.Player`
   * et `Twitch.Embed`, ce dernier combinant vidéo+chat, sont fournis).
   * La méthode documentée par Twitch pour un widget de chat seul est une
   * simple iframe pointant vers cette URL :
   * https://dev.twitch.tv/docs/embed/chat/
   *
   * `darkpopout` bascule le chat sur le thème sombre de Twitch ; on ne
   * l'ajoute qu'en thème sombre pour rester cohérent avec le reste de
   * l'interface (voir `toggleTheme()`, qui redessine le chat au
   * changement de thème).
   * @param {string} channel
   * @returns {string}
   */
  function buildChatEmbedUrl(channel) {
    let url = `https://www.twitch.tv/embed/${encodeURIComponent(channel)}/chat?parent=${encodeURIComponent(getParentDomain())}`;
    if (state.theme === "dark") {
      url += "&darkpopout";
    }
    return url;
  }

  /**
   * Crée l'iframe de chat d'une chaîne et l'ajoute au panneau.
   *
   * Pas besoin d'attendre `whenTwitchReady()` ici : à la différence du
   * lecteur vidéo, le chat n'utilise pas le SDK JS, seulement une iframe
   * simple, disponible dès que le DOM l'est.
   * @param {string} channel
   * @returns {HTMLIFrameElement}
   */
  function createChatIframe(channel) {
    const iframe = document.createElement("iframe");
    iframe.src = buildChatEmbedUrl(channel);
    iframe.dataset.channel = channel;
    iframe.title = t("chat.iframeTitle", { channel: channel });
    iframe.setAttribute("frameborder", "0");
    iframe.setAttribute("scrolling", "yes");
    el.chatEmbedContainer.appendChild(iframe);
    return iframe;
  }

  /**
   * Affiche le chat de `state.chatChannel` dans le panneau, et garde
   * chargés en arrière-plan ceux des chaînes cochées "Garder chargé".
   *
   * Le panneau contient au plus UNE iframe par chaîne (repérée par son
   * attribut `data-channel`), et monte exactement :
   * - celle de la chaîne affichée (`state.chatChannel`), SEULEMENT si le
   *   panneau est ouvert (`state.chatVisible`) : par défaut, un chat masqué
   *   n'est pas chargé, il ne consomme ni connexion ni mémoire ;
   * - celles des chaînes de `state.keptChats` encore affichées sur le mur,
   *   masquées (attribut `hidden`, purement CSS) tant qu'elles ne sont pas
   *   la chaîne affichée ou que le panneau est fermé. Elles sont chargées dès
   *   qu'elles sont cochées et dès l'ouverture de la page (même jamais
   *   affichées dans cette visite) : "gardé chargé" veut dire connecté et à
   *   jour en permanence.
   * Toute autre iframe est détruite. Changer de chaîne, ou fermer puis rouvrir
   * le panneau, revient donc à :
   * - pour un chat coché : simple bascule de visibilité — le fil de discussion
   *   et la connexion Twitch continuent de tourner, et y revenir le retrouve
   *   tel quel, sans rechargement ;
   * - pour un chat non coché : destruction en le quittant, rechargement
   *   complet en y revenant (comportement par défaut, économe en connexion et
   *   en mémoire).
   *
   * Idempotent : appelée sans que rien n'ait changé (ex. ajout d'une
   * chaîne sans rapport avec le chat affiché, voir `applyEntriesChange()`),
   * elle ne touche à aucune iframe. Une iframe montée est aussi recréée si
   * son URL ne correspond plus au thème courant (bascule sombre/clair, voir
   * `buildChatEmbedUrl()`) : Twitch fixe le thème dans l'URL, ce
   * rechargement-là est inévitable.
   *
   * Met aussi à jour la case "Garder chargé", qui reflète toujours la
   * chaîne affichée.
   */
  function renderChatOnly() {
    const visible = getVisibleChannels();
    const mounted = state.keptChats.filter((channel) => visible.includes(channel));
    if (state.chatVisible && state.chatChannel && !mounted.includes(state.chatChannel)) {
      mounted.push(state.chatChannel);
    }

    // Détruit les iframes en trop (chaîne quittée et non gardée, retirée du
    // mur, ou panneau fermé) et celles dont l'URL n'est plus au bon thème.
    const existing = new Map();
    el.chatEmbedContainer.querySelectorAll("iframe").forEach((iframe) => {
      const channel = iframe.dataset.channel;
      if (!mounted.includes(channel) || iframe.src !== buildChatEmbedUrl(channel)) {
        iframe.remove();
      } else {
        existing.set(channel, iframe);
      }
    });

    // Crée celles qui manquent, puis n'en laisse qu'une visible : les
    // autres restent montées derrière, comme le panneau entier quand on le
    // masque.
    mounted.forEach((channel) => {
      const iframe = existing.get(channel) || createChatIframe(channel);
      iframe.hidden = channel !== state.chatChannel;
    });

    el.chatKeepLoaded.disabled = !state.chatChannel;
    el.chatKeepLoaded.checked = state.keptChats.includes(state.chatChannel);
  }

  /**
   * Chats synchronisés : affiche le chat du stream
   * PRINCIPAL (couronne, emplacement 0). Appelée à chaque calcul de la
   * disposition (`applyGridLayout()`), donc dès que le principal change. Avec
   * deux streams mis en avant, c'est le premier, celui qui a le son.
   * @param {string} main le stream principal
   */
  function syncChatToMain(main) {
    if (!state.chatSync || state.chatChannel === main) return;
    state.chatChannel = main;
    el.chatSelect.value = main;
    renderChatOnly();
    persistState();
  }

  function setChatSync(enabled) {
    state.chatSync = enabled;
    updateChatSyncButton();
    persistState();
    applyGridLayout();
  }

  /**
   * Le bouton dit ce que fera un clic : "Désynchroniser les chats" (violet) tant
   * que la synchronisation est active, "Synchroniser les chats" sinon. Pas
   * d'`aria-pressed` : le texte porte déjà l'état. Appelée aussi au chargement et
   * au changement de langue.
   */
  function updateChatSyncButton() {
    const key = state.chatSync ? "chat.unsync" : "chat.sync";
    el.btnChatSync.classList.toggle("is-synced", state.chatSync);
    el.btnChatSync.title = t(`${key}.title`);
    el.chatSyncLabel.textContent = t(`${key}.label`);
  }

  /**
   * Met à jour la visibilité du panneau de chat, puis recalcule la grille :
   * masquer/afficher le chat change la largeur disponible pour les
   * lecteurs, donc leur taille optimale change aussi.
   *
   * Ne s'occupe que du panneau (`hidden` CSS, voir `.chat-panel[hidden]` dans
   * style.css) : les iframes sont chargées ou détruites par `renderChatOnly()`,
   * que le bouton du chat appelle juste après. Fermé, le panneau ne garde que
   * les chats cochés "Garder chargé".
   */
  function updateChatPanelVisibility() {
    el.chatPanel.hidden = !state.chatVisible;
    el.btnToggleChat.setAttribute("aria-pressed", String(state.chatVisible));
    scheduleGridLayout();
  }

  /* ==========================================================================
   * 9. THÈME SOMBRE / CLAIR, EN-TÊTE MASQUÉ AUTOMATIQUEMENT
   * ========================================================================== */

  /**
   * Applique `state.theme` au document (attribut `data-theme` sur <html>,
   * lu par les variables CSS) et met à jour l'état du bouton.
   */
  function applyTheme() {
    document.documentElement.dataset.theme = state.theme;
    el.helpToggleTheme.setAttribute("aria-pressed", String(state.theme === "light"));
  }

  function toggleTheme() {
    state.theme = state.theme === "dark" ? "light" : "dark";
    applyTheme();
    persistState();
    // Recharge les chats montés (affiché et gardés chargés) pour
    // appliquer/retirer `darkpopout` et rester cohérent avec le thème de
    // l'appli (voir buildChatEmbedUrl() et renderChatOnly()).
    renderChatOnly();
  }

  /**
   * Applique `state.headerAutoHide` : l'attribut `data-header-autohide` sur
   * <html> active le masquage de l'en-tête, entièrement géré en CSS (voir
   * "EN-TÊTE MASQUÉ AUTOMATIQUEMENT" dans style.css : l'en-tête remonte hors
   * de l'écran et ne revient qu'au survol du haut de l'écran ou au focus
   * clavier). Le mur de streams récupère la hauteur libérée : le
   * ResizeObserver de la zone des lecteurs (section 16) recalcule la
   * disposition, rien à faire ici.
   *
   * Le mode n'est PAS mémorisé (pas de clé localStorage, `persistState()`
   * n'en sait rien) : à chaque chargement, l'en-tête est affiché par défaut,
   * et le masquage ne vaut que pour la visite en cours.
   */
  function applyHeaderAutoHide() {
    document.documentElement.toggleAttribute("data-header-autohide", state.headerAutoHide);
    el.btnToggleHeader.setAttribute("aria-pressed", String(state.headerAutoHide));
  }

  function toggleHeaderAutoHide() {
    state.headerAutoHide = !state.headerAutoHide;
    applyHeaderAutoHide();
  }

  /* ==========================================================================
   * 10. AJOUT / VISIBILITÉ / SUPPRESSION DES CHAÎNES CONNUES
   * ========================================================================== */

  function applyEntriesChange() {
    // Une chaîne qui n'est plus affichée perd son étoile.
    state.featuredChannels = getActiveFeaturedChannels();
    // … et son exception au retrait des streams hors ligne (voir
    // `keptWhileOffline`, plus bas) : réaffichée plus tard, elle est jugée
    // à nouveau.
    keptWhileOffline.forEach((name) => {
      if (!state.entries.some((entry) => entry.name === name && entry.visible)) keptWhileOffline.delete(name);
    });
    writeChannelsToHash();
    persistState();
    renderPlayersGrid();
    renderChatSelect();
    renderChatOnly();
    // Tient la liste d'auto-complétion à jour dès qu'une chaîne est
    // ajoutée/oubliée (state.entries change de longueur) : sans ça, une
    // chaîne tout juste ajoutée ne serait suggérée qu'à la PROCHAINE
    // ouverture de la modale plutôt qu'immédiatement.
    renderKnownChannelsDatalist();
    // Fenêtre "Changer les streams" ouverte (case cochée/décochée, chaîne
    // ajoutée…) : le lien de configuration est recalculé, prêt pour le clic
    // sur « Copier le lien » (section 12).
    if (!el.modalOverlay.hidden) prepareConfigLink().catch(() => {});
  }

  function addChannelEntry(rawName) {
    const name = sanitizeChannelName(rawName);
    if (!name) return false;

    showChannelLast(name);
    applyEntriesChange();
    return true;
  }

  /**
   * Affiche une chaîne APRÈS les streams déjà affichés, qu'elle soit nouvelle ou
   * déjà connue : recochée à son ancienne place, elle décalerait les autres et
   * pourrait prendre celle du stream principal. Déjà affichée, elle ne bouge pas.
   * @param {string} name
   */
  function showChannelLast(name) {
    if (state.entries.some((entry) => entry.name === name && entry.visible)) return;
    state.entries = [...state.entries.filter((entry) => entry.name !== name), { name, visible: true }];
  }

  function setChannelVisibility(name, visible) {
    const entry = state.entries.find((e) => e.name === name);
    if (!entry) return;
    if (visible) showChannelLast(name);
    else entry.visible = false;
    applyEntriesChange();
  }

  function forgetChannelEntry(name) {
    state.entries = state.entries.filter((e) => e.name !== name);
    // Une chaîne oubliée ne peut plus rester "gardée chargée" : si elle est
    // rajoutée plus tard, son chat repart du comportement par défaut (rechargé
    // à chaque affichage).
    state.keptChats = state.keptChats.filter((channel) => channel !== name);
    // Ni son ajout automatique : rajoutée plus tard, elle repart sans.
    state.autoAddChannels = state.autoAddChannels.filter((channel) => channel !== name);
    applyEntriesChange();
    renderModalChannelsList();
    // C'était peut-être la dernière chaîne en ajout automatique.
    syncLiveStatusPolling();
  }

  /**
   * Remplit le `<datalist>` d'auto-complétion (`#modal-known-channels`)
   * du champ d'ajout de chaîne, à partir de TOUTES les chaînes déjà
   * connues de ce navigateur (`state.entries`, visibles ou non — pas
   * seulement celles actuellement affichées).
   *
   * Pourquoi seulement les chaînes déjà connues, et pas "n'importe quel
   * streamer Twitch existant" : proposer le catalogue Twitch complet
   * demanderait d'interroger son API en direct (Helix, endpoint "Search
   * Channels"), qui exige TOUJOURS un `Client-Id` ET un jeton OAuth, sans
   * exception — impossible à faire proprement depuis ce code sans
   * réintroduire soit un backend (contraire à l'architecture 100%
   * statique du projet), soit un vrai flux de connexion Twitch côté
   * utilisateur. Voir la section 11 de documentation.md pour le détail de cette
   * limite.
   *
   * Triée alphabétiquement pour un parcours prévisible dans la liste
   * déroulante (l'ordre de `state.entries`, lui, reflète l'ordre
   * d'affichage voulu par l'utilisateur — pas pertinent ici).
   */
  function renderKnownChannelsDatalist() {
    const sortedNames = state.entries
      .map((entry) => entry.name)
      .sort((a, b) => a.localeCompare(b));

    el.modalKnownChannels.innerHTML = sortedNames
      .map((name) => `<option value="${escapeHtml(name)}"></option>`)
      .join("");
  }

  /** Affiche un message d'erreur sous le champ d'ajout de chaîne. */
  function showModalAddError(message) {
    el.modalAddError.textContent = message;
    el.modalAddError.hidden = false;
    el.modalAddInput.setAttribute("aria-invalid", "true");
  }

  function hideModalAddError() {
    el.modalAddError.hidden = true;
    el.modalAddInput.removeAttribute("aria-invalid");
  }

  /* --------------------------------------------------------------------------
   * Statut "en direct" des chaînes (badge LIVE de la liste des chaînes)
   * --------------------------------------------------------------------------
   * Savoir si une chaîne est en direct passe normalement par l'API Twitch
   * (Helix, "Get Streams"), qui exige un `Client-Id` ET un jeton OAuth :
   * impossible sans backend (voir `renderKnownChannelsDatalist()`). On
   * s'appuie donc sur le CDN public de Twitch, qui sert l'aperçu d'une chaîne
   * en direct à une adresse fixe :
   *   https://static-cdn.jtvnw.net/previews-ttv/live_user_<chaîne>-80x45.jpg
   * Chaîne en direct : l'image est servie telle quelle. Chaîne hors ligne (ou
   * inexistante) : le CDN REDIRIGE vers une image générique
   * `ttv-static/404_preview-80x45.jpg`. Le CDN autorise les requêtes d'une
   * autre origine (CORS), donc `fetch()` voit l'adresse finale
   * (`response.url`) : on n'envoie qu'une requête `HEAD` (aucune image
   * téléchargée), sans cache navigateur (`no-store`). Aucune clé, aucun
   * service tiers : la requête ne part que chez Twitch, comme les lecteurs.
   *
   * Limites : c'est un comportement du CDN, pas une API documentée (s'il
   * change, la vérification échoue et AUCUN badge ne s'affiche, sans autre
   * effet) ; l'aperçu n'est rafraîchi par Twitch que toutes les quelques
   * minutes, donc un live qui vient de commencer ou de s'arrêter peut mettre
   * un peu de temps à être signalé.
   *
   * Le résultat de chaque chaîne est gardé `LIVE_STATUS_TTL` ms : rouvrir la
   * fenêtre ne relance pas toutes les requêtes. Les chaînes sont revérifiées à
   * ce rythme tant que la fenêtre est ouverte (toutes, pour les badges) et,
   * fenêtre fermée, seulement les chaînes en ajout automatique (voir
   * `getWatchedChannels()` et `applyLiveRules()` plus bas). Fenêtre fermée
   * sans chaîne marquée : aucune requête. `syncLiveStatusPolling()` lance ou
   * arrête ces revérifications.
   */

  /** Durée de validité d'un statut "en direct" (ms), qui est aussi le rythme
   *  des revérifications. */
  const LIVE_STATUS_TTL = 60 * 1000;

  /** Marge (ms) : un statut demandé il y a plus de `LIVE_STATUS_TTL` moins
   *  cette marge est déjà périmé. La minuterie revient toutes les
   *  `LIVE_STATUS_TTL` ms à quelques millisecondes près ; sans marge, le statut
   *  demandé au tour précédent serait encore valide de justesse, et la chaîne
   *  ne serait revérifiée qu'un tour sur deux. */
  const LIVE_STATUS_MARGIN = 5 * 1000;

  /**
   * Statut connu de chaque chaîne :
   *  - `live` : résultat de la dernière vérification, `true` (en direct),
   *    `false` (hors ligne) ou `null` (pas encore vérifiée, ou vérification
   *    impossible). C'est lui qu'affiche le badge ;
   *  - `lastKnown` : le dernier résultat EXPLOITABLE (`true` ou `false` ;
   *    `null` tant qu'il n'y en a eu aucun). Une vérification qui échoue entre
   *    deux "en direct" ne fait donc pas croire à un nouveau passage en
   *    direct (ajout automatique, voir `applyLiveRules()`) ;
   *  - `checkedAt` : heure de la dernière demande ; `pending` évite de lancer
   *    deux requêtes à la fois pour la même chaîne.
   * @type {Map<string, {live: boolean|null, lastKnown: boolean|null, checkedAt: number, pending: boolean}>}
   */
  const liveStatuses = new Map();

  /** Minuterie des revérifications (fenêtre ouverte, ou chaînes en ajout
   *  automatique). */
  let liveStatusTimer = null;

  /**
   * Demande au CDN de Twitch si une chaîne est en direct.
   * @param {string} channel
   * @returns {Promise<boolean|null>} `null` si la réponse est inexploitable
   */
  function fetchChannelLiveStatus(channel) {
    const url = `https://static-cdn.jtvnw.net/previews-ttv/live_user_${encodeURIComponent(channel)}-80x45.jpg`;
    return fetch(url, { method: "HEAD", cache: "no-store" })
      .then((response) => {
        if (!response.ok || !response.url) return null;
        return !/\/404_preview[^/]*$/.test(response.url);
      })
      .catch(() => null);
  }

  /**
   * Les chaînes à vérifier : TOUTES celles de la liste quand la fenêtre est
   * ouverte (badges) ; sinon, seulement les chaînes en ajout automatique, sur
   * le mur ou non (il faut les avoir vues hors ligne pour savoir qu'elles
   * REPASSENT en direct). "Enlever les streams hors ligne" n'en ajoute
   * aucune : elle écoute les lecteurs du mur (`notePlayerLiveStatus()`).
   * @returns {string[]}
   */
  function getWatchedChannels() {
    if (!el.modalOverlay.hidden) return state.entries.map((entry) => entry.name);
    return [...state.autoAddChannels];
  }

  /**
   * Vérifie le statut des chaînes à surveiller dont le résultat est absent ou
   * périmé. À chaque réponse : badge mis à jour, passage en direct noté, puis
   * le mur suit les lives (`scheduleLiveRules()`).
   */
  function refreshLiveStatuses() {
    const now = Date.now();
    getWatchedChannels().forEach((name) => {
      const known = liveStatuses.get(name);
      if (known && (known.pending || now - known.checkedAt < LIVE_STATUS_TTL - LIVE_STATUS_MARGIN)) return;

      const record = known || { live: null, lastKnown: null, checkedAt: 0, pending: false };
      record.checkedAt = now;
      record.pending = true;
      liveStatuses.set(name, record);
      fetchChannelLiveStatus(name).then((live) => {
        record.live = live;
        record.pending = false;
        if (live !== null) {
          // Vue en direct alors qu'elle ne l'était pas (ou pour la première
          // fois depuis le chargement) : un passage en direct, pour l'ajout
          // automatique.
          if (live && record.lastKnown !== true) channelsWentLive.add(name);
          record.lastKnown = live;
        }
        scheduleLiveStatusDisplay();
        scheduleLiveRules();
      });
    });
  }

  /**
   * Lance ou arrête les revérifications régulières selon ce qui en a besoin :
   * la fenêtre ouverte (badges) ou au moins une chaîne en ajout automatique.
   * Vérifie aussitôt les statuts absents ou périmés. À rappeler dès que l'un
   * de ces deux points change.
   */
  function syncLiveStatusPolling() {
    const needed = !el.modalOverlay.hidden || state.autoAddChannels.length > 0;
    if (!needed) {
      if (liveStatusTimer !== null) clearInterval(liveStatusTimer);
      liveStatusTimer = null;
      return;
    }
    refreshLiveStatuses();
    if (liveStatusTimer === null) liveStatusTimer = setInterval(refreshLiveStatuses, LIVE_STATUS_TTL);
  }

  /**
   * Affiche le badge d'une chaîne selon son statut connu : « LIVE » (rouge) en
   * direct, « HORS LIGNE » (discret) sinon, rien tant que le statut est
   * inconnu.
   * @param {HTMLElement} badge
   * @param {string} channel
   */
  function applyLiveBadge(badge, channel) {
    const known = liveStatuses.get(channel);
    const live = known ? known.live : null;
    badge.hidden = live === null;
    badge.classList.toggle("is-live", live === true);
    badge.classList.toggle("is-offline", live === false);
    if (live === null) return;
    badge.textContent = t(live ? "modal.channel.live" : "modal.channel.offline");
    badge.title = t(live ? "modal.channel.live.title" : "modal.channel.offline.title", { channel });
  }

  /** Comparaison alphabétique des noms de chaînes (sans tenir compte de la
   *  casse ; `numeric` range "chaine2" avant "chaine10"). */
  const channelNameCollator = new Intl.Collator(undefined, { sensitivity: "base", numeric: true });

  /**
   * Ordre de la liste des chaînes de la fenêtre : les chaînes EN DIRECT
   * d'abord, puis toutes les autres (hors ligne, ou statut pas encore connu),
   * chaque groupe par ordre alphabétique. Ce n'est qu'un ordre d'AFFICHAGE :
   * `state.entries` (l'ordre des tuiles sur le mur) n'est pas touché.
   * @returns {Array<{name: string, visible: boolean}>}
   */
  function getModalChannelsOrder() {
    const isLive = (name) => {
      const known = liveStatuses.get(name);
      return Boolean(known && known.live === true);
    };
    return state.entries
      .slice()
      .sort((a, b) => Number(isLive(b.name)) - Number(isLive(a.name)) || channelNameCollator.compare(a.name, b.name));
  }

  /** Évite de redessiner la liste une fois par réponse quand plusieurs
   *  statuts arrivent en même temps. */
  let liveStatusDisplayScheduled = false;

  /**
   * Un statut vient d'arriver : met à jour les badges, et RÉORDONNE la liste
   * si une chaîne change de groupe (en direct / pas en direct). Rien à faire
   * si la fenêtre est fermée (elle sera dessinée à jour à l'ouverture).
   */
  function scheduleLiveStatusDisplay() {
    if (liveStatusDisplayScheduled) return;
    liveStatusDisplayScheduled = true;
    requestAnimationFrame(() => {
      liveStatusDisplayScheduled = false;
      if (el.modalOverlay.hidden) return;

      const rows = Array.from(el.modalChannelsList.querySelectorAll(".modal-channel-row"));
      const shownOrder = rows.map((row) => row.dataset.channel).join("\n");
      const wantedOrder = getModalChannelsOrder().map((entry) => entry.name).join("\n");
      if (shownOrder === wantedOrder) {
        rows.forEach((row) => applyLiveBadge(row.querySelector(".modal-channel-live"), row.dataset.channel));
      } else {
        rerenderModalChannelsListKeepingFocus();
      }
    });
  }

  /**
   * Redessine la liste des chaînes sans perdre la place de l'utilisateur :
   * même défilement, et le focus clavier revient sur le même élément (case à
   * cocher ou croix) de la même chaîne, à sa nouvelle position.
   */
  function rerenderModalChannelsListKeepingFocus() {
    const active = document.activeElement;
    const activeRow = active && el.modalChannelsList.contains(active) ? active.closest(".modal-channel-row") : null;
    const focusedChannel = activeRow ? activeRow.dataset.channel : null;
    const focusedClass = activeRow ? active.classList[0] : null;
    const scrollTop = el.modalChannelsList.scrollTop;

    renderModalChannelsList();

    el.modalChannelsList.scrollTop = scrollTop;
    if (focusedChannel && focusedClass) {
      const target = el.modalChannelsList.querySelector(
        `.modal-channel-row[data-channel="${CSS.escape(focusedChannel)}"] .${focusedClass}`
      );
      if (target) target.focus();
    }
  }

  /* --------------------------------------------------------------------------
   * Le mur suit les lives : streams hors ligne retirés, ajout automatique
   * --------------------------------------------------------------------------
   * Deux réglages de la fenêtre "Changer les streams" :
   *
   *  - la case "Enlever les streams hors ligne" (`state.removeOffline`), sous
   *    la liste : un stream du mur dont le LECTEUR annonce que la chaîne est
   *    hors ligne (évènement OFFLINE du SDK Twitch, voir `watchPlayer()`,
   *    section 6) en est retiré — décoché, il reste dans la liste. Aucune
   *    requête n'est faite pour cela : le lecteur, qui affiche la chaîne, le
   *    sait déjà. Le retrait attend `PLAYER_OFFLINE_GRACE` : si le lecteur
   *    annonce la chaîne de nouveau en direct entre-temps (coupure de quelques
   *    instants chez le streamer), le stream reste. Exception : une chaîne que
   *    l'utilisateur vient d'afficher lui-même (cochée ou ajoutée) alors
   *    qu'elle n'était pas en direct reste sur le mur — sinon elle
   *    disparaîtrait sous ses yeux ; elle en sera retirée à la fin de son
   *    prochain live (`keptWhileOffline`). Un lecteur qui n'annonce rien
   *    (chargement raté) ne fait rien retirer ;
   *
   *  - le bouton aux deux flèches de chaque chaîne, "Ajout automatique"
   *    (`state.autoAddChannels`) : une chaîne marquée est ajoutée au mur, après
   *    les streams déjà affichés, quand la vérification ci-dessus (CDN) la voit
   *    PASSER en direct — ce qui compte aussi la première vérification après
   *    le chargement de la page : ouvrir StreamWall affiche les chaînes
   *    marquées déjà en direct. Seul le passage compte : une chaîne en direct
   *    que l'utilisateur retire du mur n'y revient pas avant son prochain live.
   *    Une chaîne absente du mur n'a pas de lecteur : c'est le seul réglage qui
   *    fait continuer la vérification fenêtre fermée (`getWatchedChannels()`),
   *    et pour les seules chaînes marquées. Une vérification impossible
   *    (`null`, voir les limites plus haut) n'ajoute rien.
   *
   * Chaque changement est annoncé par un toast, en haut à gauche
   * (`showToast(…, "top-left")`).
   */

  /** Délai (ms) entre l'annonce "hors ligne" d'un lecteur et le retrait de son
   *  stream, pour qu'une courte coupure ne retire pas le stream qu'on regarde. */
  const PLAYER_OFFLINE_GRACE = 30 * 1000;

  /**
   * Dernier statut annoncé par le lecteur de chaque stream du mur : `online`
   * (évènement ONLINE) ou non (OFFLINE), et `at`, son heure (`Date.now()`).
   * Effacé quand le lecteur est détruit (`unwatchPlayer()`).
   * @type {Map<string, {online: boolean, at: number}>}
   */
  const playerLiveStatuses = new Map();

  /** Chaînes vues passer en direct depuis le dernier `applyLiveRules()`. */
  const channelsWentLive = new Set();

  /**
   * Chaînes affichées par l'utilisateur alors qu'elles n'étaient pas en direct
   * (ou pas encore vérifiées) : "Enlever les streams hors ligne" les laisse
   * sur le mur jusqu'à ce qu'elles soient vues en direct. Une chaîne qui
   * quitte le mur perd cette exception (`applyEntriesChange()`).
   * @type {Set<string>}
   */
  const keptWhileOffline = new Set();

  /**
   * Le lecteur d'un stream du mur vient d'annoncer sa chaîne en direct ou hors
   * ligne. En direct : l'exception de `keptWhileOffline` n'a plus lieu d'être
   * (le stream sera retiré à la fin de ce live). Hors ligne : si la case est
   * cochée, le retrait est réexaminé une fois `PLAYER_OFFLINE_GRACE` écoulé —
   * `applyLiveRules()` regarde alors le DERNIER statut annoncé.
   * @param {string} channel
   * @param {boolean} online
   */
  function notePlayerLiveStatus(channel, online) {
    playerLiveStatuses.set(channel, { online, at: Date.now() });
    if (online) keptWhileOffline.delete(channel);
    else if (state.removeOffline) setTimeout(scheduleLiveRules, PLAYER_OFFLINE_GRACE);
  }

  /**
   * Ce stream du mur est-il à retirer ? Son lecteur l'annonce hors ligne depuis
   * `PLAYER_OFFLINE_GRACE` au moins (ou depuis n'importe quand si `immediate`).
   * @param {string} name
   * @param {boolean} immediate
   * @returns {boolean}
   */
  function isReportedOffline(name, immediate) {
    const reported = playerLiveStatuses.get(name);
    return Boolean(reported && !reported.online && (immediate || Date.now() - reported.at >= PLAYER_OFFLINE_GRACE));
  }

  /** Icône du bouton "Ajout automatique" : deux flèches qui tournent en rond
   *  (à ne pas confondre avec la flèche unique de "Recharger", section 6).
   *  Dessinée au trait (`currentColor`) : elle prend la couleur du bouton. */
  const AUTO_ADD_ICON_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"
        stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 0 1 13.66-5.66L20 8.5M20 3.5v5h-5" /><path d="M20 12a8 8 0 0 1-13.66 5.66L4 15.5M4 20.5v-5h5" /></svg>`;

  /** Le dernier statut vérifié de cette chaîne est-il "en direct" ? */
  function isKnownLive(name) {
    const known = liveStatuses.get(name);
    return Boolean(known && known.live === true);
  }

  /**
   * L'utilisateur vient d'afficher lui-même une chaîne (case cochée, chaîne
   * ajoutée) : si elle n'est pas en direct, ou pas encore vérifiée, elle
   * échappe au retrait des streams hors ligne jusqu'à son prochain live.
   * @param {string} name
   */
  function noteShownByUser(name) {
    if (!isKnownLive(name)) keptWhileOffline.add(name);
  }

  /** Un passage de `applyLiveRules()` est-il déjà prévu ? */
  let liveRulesScheduled = false;

  /**
   * Regroupe les réponses (et annonces des lecteurs) arrivées ensemble : un
   * seul passage, donc un seul toast. Par `setTimeout` et non
   * `requestAnimationFrame` : il doit aussi tourner quand l'onglet est en
   * arrière-plan (où les images ne sont plus dessinées).
   */
  function scheduleLiveRules() {
    if (liveRulesScheduled) return;
    liveRulesScheduled = true;
    setTimeout(() => {
      liveRulesScheduled = false;
      applyLiveRules();
    }, 250);
  }

  /**
   * Fait suivre les lives au mur : retire les streams que leur lecteur annonce
   * hors ligne (si la case est cochée) et ajoute les chaînes marquées qui
   * viennent de passer en direct. Voir l'en-tête de cette partie.
   * @param {boolean} [immediate] sans attendre `PLAYER_OFFLINE_GRACE` : quand
   *   on vient de cocher la case, les streams déjà annoncés hors ligne partent
   *   aussitôt.
   */
  function applyLiveRules(immediate = false) {
    // Une chaîne vue en direct (badge de la fenêtre ouverte) n'a plus besoin
    // de son exception : elle sera retirée à la fin de ce live.
    keptWhileOffline.forEach((name) => {
      if (isKnownLive(name)) keptWhileOffline.delete(name);
    });

    const removed = [];
    if (state.removeOffline) {
      state.entries.forEach((entry) => {
        if (!entry.visible || keptWhileOffline.has(entry.name) || !isReportedOffline(entry.name, immediate)) return;
        entry.visible = false;
        removed.push(entry.name);
      });
    }

    const added = [];
    channelsWentLive.forEach((name) => {
      // Toujours en direct au moment d'agir (le statut a pu changer depuis).
      if (!state.autoAddChannels.includes(name) || !isKnownLive(name)) return;
      const entry = state.entries.find((candidate) => candidate.name === name);
      if (!entry || entry.visible) return;
      showChannelLast(name);
      added.push(name);
    });
    channelsWentLive.clear();

    if (removed.length === 0 && added.length === 0) return;
    applyEntriesChange();
    if (!el.modalOverlay.hidden) rerenderModalChannelsListKeepingFocus();
    const messages = [];
    if (removed.length > 0) {
      messages.push(t("toast.offlineRemoved", { count: removed.length, channels: removed.join(", ") }));
    }
    if (added.length > 0) {
      messages.push(t("toast.autoAdded", { count: added.length, channels: added.join(", ") }));
    }
    // En haut à gauche, dans la barre du haut : il ne recouvre aucune vidéo
    // (voir showToast()).
    showToast(messages.join(" "), "top-left");
  }

  /**
   * Case "Enlever les streams hors ligne". La cocher retire aussitôt du mur
   * les streams déjà annoncés hors ligne par leur lecteur, exceptions
   * comprises (c'est ce qu'on demande en la cochant), puis les autres dès que
   * leur lecteur les annonce hors ligne. Elle ne lance aucune vérification
   * auprès de Twitch.
   * @param {boolean} enabled
   */
  function setRemoveOffline(enabled) {
    state.removeOffline = enabled;
    el.modalRemoveOffline.checked = enabled;
    persistState();
    if (enabled) {
      keptWhileOffline.clear();
      applyLiveRules(true);
    }
    // Le réglage fait partie de la configuration à transférer (section 12).
    if (!el.modalOverlay.hidden) prepareConfigLink().catch(() => {});
  }

  /**
   * Bouton aux deux flèches d'une chaîne : la met en ajout automatique, ou l'en
   * retire. Marquée alors qu'elle est déjà en direct, elle est ajoutée au mur
   * tout de suite (c'est le cas qui se présenterait au prochain chargement).
   * @param {string} name
   */
  function toggleAutoAdd(name) {
    const enabled = !state.autoAddChannels.includes(name);
    state.autoAddChannels = state.autoAddChannels.filter((channel) => channel !== name);
    if (enabled) state.autoAddChannels.push(name);

    const entry = state.entries.find((candidate) => candidate.name === name);
    if (enabled && entry && !entry.visible && isKnownLive(name)) {
      showChannelLast(name);
      applyEntriesChange(); // enregistre aussi l'état
    } else {
      persistState();
      if (!el.modalOverlay.hidden) prepareConfigLink().catch(() => {});
    }
    rerenderModalChannelsListKeepingFocus();
    syncLiveStatusPolling();
  }

  /**
   * Bouton "Ajout automatique" d'une ligne : enfoncé (`aria-pressed`) quand la
   * chaîne est marquée, avec une infobulle qui dit ce qu'un clic fera.
   * @param {HTMLButtonElement} button
   * @param {string} channel
   */
  function applyAutoAddButton(button, channel) {
    const enabled = state.autoAddChannels.includes(channel);
    button.setAttribute("aria-pressed", String(enabled));
    button.setAttribute("aria-label", t("modal.channel.autoAdd", { channel }));
    button.title = t(enabled ? "modal.channel.autoAdd.on.title" : "modal.channel.autoAdd.off.title", { channel });
  }

  function renderModalChannelsList() {
    el.modalChannelsList.innerHTML = "";

    if (state.entries.length === 0) {
      const empty = document.createElement("li");
      empty.className = "modal-channels-empty";
      empty.textContent = t("modal.channels.empty");
      el.modalChannelsList.appendChild(empty);
      return;
    }

    // En direct d'abord, puis par ordre alphabétique (getModalChannelsOrder()).
    getModalChannelsOrder().forEach((entry) => {
      const row = document.createElement("li");
      row.className = "modal-channel-row";
      row.dataset.channel = entry.name;

      // Badge « LIVE » / « HORS LIGNE » : rempli par applyLiveBadge(), masqué
      // tant que le statut n'est pas connu. Puis le bouton "Ajout automatique"
      // (deux flèches en rond, applyAutoAddButton()) juste à gauche de la
      // croix : de largeur fixe, il reste aligné d'une ligne à l'autre, quelle
      // que soit la largeur du badge.
      const checkboxId = `modal-checkbox-${entry.name}`;
      row.innerHTML = `
        <input type="checkbox" class="modal-channel-checkbox" id="${checkboxId}" ${entry.visible ? "checked" : ""} />
        <label for="${checkboxId}" class="modal-channel-label">${entry.name}</label>
        <span class="modal-channel-live" hidden></span>
        <button type="button" class="modal-channel-autoadd">${AUTO_ADD_ICON_SVG}</button>
        <button type="button" class="modal-channel-forget">×</button>
      `;
      applyLiveBadge(row.querySelector(".modal-channel-live"), entry.name);
      applyAutoAddButton(row.querySelector(".modal-channel-autoadd"), entry.name);
      row.querySelector(".modal-channel-forget").setAttribute("aria-label", t("modal.channel.forget", { channel: entry.name }));

      row.querySelector(".modal-channel-checkbox").addEventListener("change", (event) => {
        setChannelVisibility(entry.name, event.target.checked);
        // Cochée hors ligne : "Enlever les streams hors ligne" la laisse.
        if (event.target.checked) noteShownByUser(entry.name);
      });

      row.querySelector(".modal-channel-autoadd").addEventListener("click", () => {
        toggleAutoAdd(entry.name);
      });

      row.querySelector(".modal-channel-forget").addEventListener("click", () => {
        forgetChannelEntry(entry.name);
      });

      el.modalChannelsList.appendChild(row);
    });
  }

  function handleModalAddChannel() {
    const result = validateChannelName(el.modalAddInput.value);
    if (!result.ok) {
      showModalAddError(result.message);
      el.modalAddInput.focus();
      return;
    }

    hideModalAddError();
    const wasShown = getVisibleChannels().includes(result.name);
    addChannelEntry(result.name);
    // Ajoutée hors ligne : "Enlever les streams hors ligne" la laisse (rien ne
    // change pour un stream déjà sur le mur).
    if (!wasShown) noteShownByUser(result.name);
    el.modalAddInput.value = "";
    renderModalChannelsList();
    // La chaîne ajoutée n'a pas encore de statut : seule elle est vérifiée
    // (celui des autres est encore valide).
    refreshLiveStatuses();
    el.modalAddInput.focus();
  }

  /* ==========================================================================
   * 11. DISPOSITIONS : UN SEUL SYSTÈME (FORME DES TUILES, AVEC OU SANS STREAMS)
   * ========================================================================== */

  /*
   * Une DISPOSITION est une organisation du mur enregistrée sous un nom. Elle
   * retient toujours sa FORME :
   *  - `slots`    : le nombre de tuiles ;
   *  - `featured` : le nombre de streams mis en avant (★, de 0 à 2), qui
   *                 occupent les premiers emplacements ;
   *  - `pins`     : la taille des tuiles ajustée à la main, par emplacement,
   *                 sous la même forme que `manualLayouts` (section 5) ; `{}`
   *                 veut dire « disposition automatique », celle par défaut, qui
   *                 s'adapte à la forme de l'écran ;
   * et, si on le souhaite (case « Retenir les streams » à l'enregistrement),
   * SES STREAMS :
   *  - `channels` : les chaînes, dans l'ordre des emplacements (la première est
   *                 le stream principal), ou `null` pour une forme seule.
   *
   * APPLIQUER une disposition :
   *  - AVEC ses streams : ce sont eux qui s'affichent, dans leur ordre, avec
   *    leurs étoiles et la taille de leurs tuiles ; les autres chaînes sont
   *    décochées, pas oubliées (`placeLayoutStreams()`) ;
   *  - en FORME SEULE (disposition sans streams, disposition conseillée, ou
   *    bouton « Appliquer à mes streams » d'une disposition avec streams) : les
   *    streams affichés sont répartis sur ses tuiles — le stream principal dans
   *    la principale —, ceux en trop sont décochés, et s'il en manque, des
   *    chaînes connues mais masquées sont réaffichées (`dispatchStreamsOnLayout()`).
   * Dans les deux cas, la forme est écrite comme une disposition ajustée à la
   * main (`manualLayouts`) sous sa signature (`<étoiles>:<tuiles>`, voir
   * `getLayoutSignature()`), et tout le reste — calcul, redimensionnement,
   * réorganisation — est la mécanique habituelle. Rien n'est verrouillé : les
   * étoiles font partie de la forme au lieu de la « suspendre », et le mur
   * s'utilise ensuite exactement comme d'habitude.
   *
   * La disposition appliquée en dernier est retenue (`state.activeLayout`) :
   * tant que l'écran a sa forme (même nombre de tuiles et d'étoiles), le
   * panneau la signale comme AFFICHÉE, ou MODIFIÉE si une tuile a été
   * redimensionnée ou un stream changé de place depuis — avec « Mettre à jour »,
   * qui l'enregistre telle qu'elle est maintenant, et « Rétablir ».
   *
   * Tout se passe dans la fenêtre du bouton « + » (« Changer les streams »),
   * sous la liste des chaînes (#modal-layouts) : enregistrer le mur, la liste
   * des dispositions et les dispositions conseillées. Chaque disposition se
   * partage par un lien.
   *
   * Ce système remplace les anciennes « dispositions favorites » (des streams
   * avec leurs tailles) et les anciens « modèles de disposition » (une forme
   * seule), qui se recoupaient et se bloquaient l'un l'autre. Les deux sont
   * convertis au chargement (`migrateLegacyLayouts()`), et leurs liens de
   * partage s'ouvrent toujours.
   *
   * @typedef {{id: string, name: string, slots: number, featured: number,
   *            pins: Record<number, Pin>, channels: string[]|null,
   *            builtin?: boolean}} Layout
   */

  /** Longueur maximale du nom d'une disposition. */
  const LAYOUT_NAME_MAX_LENGTH = 40;

  /**
   * Génère un identifiant unique pour une disposition. Pas besoin de garanties
   * cryptographiques, juste assez d'entropie pour éviter les collisions entre
   * deux enregistrements successifs dans ce navigateur.
   * @returns {string}
   */
  function generateLayoutId() {
    return `layout-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  /**
   * Nombre d'étoiles qui comptent vraiment pour la forme : une mise en avant
   * sans autre stream à côté n'en est pas une (même règle que
   * `isFeatureSplitActive()`).
   * @param {{slots: number, featured: number}} layout
   * @returns {number}
   */
  function getEffectiveFeatured(layout) {
    return layout.featured > 0 && layout.slots > layout.featured ? layout.featured : 0;
  }

  /**
   * Signature (`manualLayouts`) sous laquelle s'écrit la forme d'une disposition.
   * @param {{slots: number, featured: number}} layout
   * @returns {string}
   */
  function getSignatureOfLayout(layout) {
    return getLayoutSignature(getEffectiveFeatured(layout), layout.slots);
  }

  /**
   * La disposition retient-elle des tailles AJUSTÉES À LA MAIN (au moins une
   * épingle) ? Sinon, c'est la disposition automatique.
   * @param {{pins: Record<number, Pin>}} layout
   * @returns {boolean}
   */
  function hasCustomSizes(layout) {
    return Object.keys(layout.pins).length > 0;
  }

  /**
   * Deux ensembles d'épingles sont-ils les mêmes (mêmes emplacements, mêmes
   * rectangles à `tolerance` près) ?
   * @param {Record<number, Pin>} a
   * @param {Record<number, Pin>} b
   * @param {number} [tolerance]
   * @returns {boolean}
   */
  function samePins(a, b, tolerance = 1e-4) {
    const slotsA = Object.keys(a);
    if (slotsA.length !== Object.keys(b).length) return false;
    return slotsA.every(
      (slot) => b[slot] && ["x0", "y0", "x1", "y1"].every((key) => Math.abs(a[slot][key] - b[slot][key]) <= tolerance)
    );
  }

  /**
   * Nom de disposition nettoyé (espaces autour retirés, longueur bornée).
   * @param {unknown} raw
   * @returns {string} chaîne vide si inexploitable
   */
  function cleanLayoutName(raw) {
    return typeof raw === "string" ? raw.trim().slice(0, LAYOUT_NAME_MAX_LENGTH) : "";
  }

  /**
   * Un nom libre parmi `layouts` (sans tenir compte de la casse) : `name`
   * lui-même s'il est libre, sinon `name (2)`, `name (3)`… — pour ne jamais
   * écraser en douce une disposition (import, migration).
   * @param {string} name
   * @param {Layout[]} [layouts]
   * @returns {string}
   */
  function getFreeLayoutName(name, layouts = state.layouts) {
    const isTaken = (candidate) => layouts.some((layout) => layout.name.toLowerCase() === candidate.toLowerCase());
    if (!isTaken(name)) return name;
    const base = name.slice(0, LAYOUT_NAME_MAX_LENGTH - 5);
    let suffix = 2;
    while (isTaken(`${base} (${suffix})`)) suffix++;
    return `${base} (${suffix})`;
  }

  /**
   * Relit une disposition venue de localStorage, d'un fichier ou d'un lien,
   * sans jamais planter : renvoie une copie propre, ou `null` si elle est
   * inexploitable. Exige un nom, de 1 à `MAX_LAYOUT_SLOTS` tuiles, un nombre
   * d'étoiles possible, des épingles valides (`isValidPin()`) dont l'emplacement
   * existe, et, pour une disposition avec streams, autant de noms de chaînes
   * valides et distincts que de tuiles. Les noms de chaînes sont repassés par
   * `sanitizeChannelName()` : ils sont ensuite insérés dans des gabarits HTML
   * (section 6), une donnée importée ne doit donc rien pouvoir y glisser.
   * @param {unknown} raw
   * @returns {Layout|null}
   */
  function sanitizeLayout(raw) {
    if (raw === null || typeof raw !== "object") return null;
    const name = cleanLayoutName(raw.name);
    const { slots } = raw;
    if (!name || !Number.isInteger(slots) || slots < 1 || slots > MAX_LAYOUT_SLOTS) return null;

    const featured = raw.featured === undefined ? 0 : raw.featured;
    if (!Number.isInteger(featured) || featured < 0 || featured > Math.min(MAX_FEATURED_CHANNELS, slots)) return null;

    const pins = raw.pins === undefined ? {} : raw.pins;
    if (pins === null || typeof pins !== "object" || Array.isArray(pins)) return null;
    const pinsOk = Object.entries(pins).every(
      ([slot, pin]) => /^\d+$/.test(slot) && Number(slot) < slots && isValidPin(pin)
    );
    if (!pinsOk) return null;

    let channels = null;
    if (Array.isArray(raw.channels)) {
      channels = raw.channels.map((channel) => (typeof channel === "string" ? sanitizeChannelName(channel) : ""));
      if (channels.length !== slots || channels.some((channel) => !channel) || new Set(channels).size !== slots) {
        return null;
      }
    } else if (raw.channels !== null && raw.channels !== undefined) {
      return null;
    }

    const id = typeof raw.id === "string" && raw.id && !raw.id.startsWith("builtin:") ? raw.id : generateLayoutId();
    return { id, name, slots, featured, pins: copyPins(pins), channels };
  }

  /**
   * Nettoie une liste de dispositions (voir `sanitizeLayout()`) : écarte les
   * inexploitables, et rend identifiants et noms uniques.
   * @param {unknown} list
   * @returns {Layout[]}
   */
  function sanitizeLayouts(list) {
    if (!Array.isArray(list)) return [];
    const result = [];
    list.forEach((raw) => {
      const layout = sanitizeLayout(raw);
      if (!layout) return;
      if (result.some((other) => other.id === layout.id)) layout.id = generateLayoutId();
      layout.name = getFreeLayoutName(layout.name, result);
      result.push(layout);
    });
    return result;
  }

  /**
   * Relit la disposition appliquée en dernier (`state.activeLayout`) :
   * `{ id, shapeOnly }`, où `shapeOnly` dit si elle a été appliquée en forme
   * seule (ses streams, si elle en a, n'entrent alors pas en compte pour savoir
   * si elle a été modifiée).
   * @param {unknown} raw
   * @returns {{id: string, shapeOnly: boolean}|null}
   */
  function sanitizeActiveLayout(raw) {
    if (raw === null || typeof raw !== "object" || typeof raw.id !== "string" || !raw.id) return null;
    return { id: raw.id, shapeOnly: raw.shapeOnly === true };
  }

  /* ---- Formes en vignettes (dispositions conseillées, anciens modèles) ---- */

  /** Écart (en fraction de la zone) sous lequel deux bords de vignettes sont
   *  considérés comme le même bord (voir `normalizeShapeCells()`). */
  const SHAPE_EDGE_TOLERANCE = 1e-4;

  /** Raccourci : une épingle (rectangle en fractions de la zone). */
  function makePin(x0, y0, x1, y1) {
    return { x0, y0, x1, y1 };
  }

  /**
   * Les vignettes d'une grille régulière de `cols` × `rows`, dans l'ordre de
   * lecture.
   * @param {number} cols
   * @param {number} rows
   * @returns {Pin[]}
   */
  function gridPins(cols, rows) {
    const pins = [];
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        pins.push(makePin(col / cols, row / rows, (col + 1) / cols, (row + 1) / rows));
      }
    }
    return pins;
  }

  /**
   * DISPOSITIONS CONSEILLÉES : les formes prédéfinies proposées en bas du
   * panneau ; un clic en applique une aux streams affichés, en forme seule
   * (identifiant `builtin:<key>`, voir `toBuiltinLayout()`). Chacune est un
   * pavage exact de la zone, découpable en deux de proche en proche (comme le
   * solveur sait le respecter, voir `isGuillotineTiling()`), ses vignettes dans
   * l'ordre de lecture ; `main` est sa vignette principale (celle qui reçoit le
   * stream principal). Le libellé de chacune est la clé
   * `layout.builtin.<key>` d'i18n.js.
   * @type {{key: string, cells: Pin[], main: number}[]}
   */
  const THIRD = 1 / 3;
  const TWO_THIRDS = 2 / 3;
  const BUILTIN_LAYOUTS = [
    { key: "duo", main: 0, cells: gridPins(2, 1) },
    {
      key: "main2",
      main: 0,
      cells: [makePin(0, 0, TWO_THIRDS, 1), makePin(TWO_THIRDS, 0, 1, 0.5), makePin(TWO_THIRDS, 0.5, 1, 1)],
    },
    {
      key: "main3right",
      main: 0,
      cells: [
        makePin(0, 0, 0.75, 1),
        makePin(0.75, 0, 1, THIRD),
        makePin(0.75, THIRD, 1, TWO_THIRDS),
        makePin(0.75, TWO_THIRDS, 1, 1),
      ],
    },
    {
      key: "main3bottom",
      main: 0,
      cells: [
        makePin(0, 0, 1, TWO_THIRDS),
        makePin(0, TWO_THIRDS, THIRD, 1),
        makePin(THIRD, TWO_THIRDS, TWO_THIRDS, 1),
        makePin(TWO_THIRDS, TWO_THIRDS, 1, 1),
      ],
    },
    { key: "grid4", main: 0, cells: gridPins(2, 2) },
    {
      key: "main5",
      main: 0,
      cells: [
        makePin(0, 0, TWO_THIRDS, TWO_THIRDS),
        makePin(TWO_THIRDS, 0, 1, THIRD),
        makePin(TWO_THIRDS, THIRD, 1, TWO_THIRDS),
        makePin(0, TWO_THIRDS, THIRD, 1),
        makePin(THIRD, TWO_THIRDS, TWO_THIRDS, 1),
        makePin(TWO_THIRDS, TWO_THIRDS, 1, 1),
      ],
    },
    { key: "grid6", main: 0, cells: gridPins(3, 2) },
    {
      key: "main7",
      main: 0,
      cells: [
        makePin(0, 0, 0.75, 0.75),
        makePin(0.75, 0, 1, 0.25),
        makePin(0.75, 0.25, 1, 0.5),
        makePin(0.75, 0.5, 1, 0.75),
        makePin(0, 0.75, 0.25, 1),
        makePin(0.25, 0.75, 0.5, 1),
        makePin(0.5, 0.75, 0.75, 1),
        makePin(0.75, 0.75, 1, 1),
      ],
    },
    { key: "grid9", main: 0, cells: gridPins(3, 3) },
  ];

  /**
   * Ordre de lecture de deux vignettes : de haut en bas, puis de gauche à
   * droite (comparateur pour `Array.prototype.sort`).
   * @param {Pin} a
   * @param {Pin} b
   * @returns {number}
   */
  function compareReadingOrder(a, b) {
    return Math.abs(a.y0 - b.y0) > SHAPE_EDGE_TOLERANCE ? a.y0 - b.y0 : a.x0 - b.x0;
  }

  /**
   * Rend un ensemble de vignettes PROPRE : les bords presque égaux (à
   * `SHAPE_EDGE_TOLERANCE` près) deviennent exactement égaux, et ceux qui
   * frôlent les bords de la zone y sont collés. Sert aux anciens liens de
   * modèle, dont les millièmes (voir `encodePin()`) doivent retomber juste.
   * @param {Pin[]} pins
   * @returns {Pin[]} nouvelles épingles (l'entrée n'est pas modifiée)
   */
  function normalizeShapeCells(pins) {
    const snapAxis = (keys) => {
      const values = [...new Set(pins.flatMap((pin) => keys.map((key) => pin[key])))].sort((a, b) => a - b);
      const snapped = new Map();
      let anchor = null;
      values.forEach((value) => {
        if (anchor === null || value - anchor > SHAPE_EDGE_TOLERANCE) anchor = value;
        snapped.set(value, anchor);
      });
      return snapped;
    };
    const xs = snapAxis(["x0", "x1"]);
    const ys = snapAxis(["y0", "y1"]);
    const clean = (value) => {
      const rounded = Math.round(value * 1e6) / 1e6;
      if (rounded < SHAPE_EDGE_TOLERANCE) return 0;
      if (rounded > 1 - SHAPE_EDGE_TOLERANCE) return 1;
      return rounded;
    };
    return pins.map((pin) =>
      makePin(clean(xs.get(pin.x0)), clean(ys.get(pin.y0)), clean(xs.get(pin.x1)), clean(ys.get(pin.y1)))
    );
  }

  /**
   * Les vignettes se découpent-elles en deux, de proche en proche, par des
   * coupes horizontales ou verticales qui n'en traversent aucune (une
   * "partition guillotine") ? C'est la seule forme de pavage que le solveur
   * (`solveLayout()`, section 5) sait respecter exactement quand TOUTES les
   * tuiles sont épinglées : un "moulinet" (quatre vignettes tournant autour
   * d'une cinquième) pave bien la zone, mais aucune coupe ne le sépare. Ce
   * contrôle écarte un ancien lien de modèle ou un stockage modifié à la main.
   * @param {Pin[]} cells
   * @param {Pin} [region] la région à découper (la zone entière par défaut)
   * @returns {boolean}
   */
  function isGuillotineTiling(cells, region = makePin(0, 0, 1, 1)) {
    if (cells.length <= 1) return true;
    const eps = SHAPE_EDGE_TOLERANCE;
    for (const [low, high] of [
      ["y0", "y1"],
      ["x0", "x1"],
    ]) {
      const cuts = [...new Set(cells.map((cell) => cell[high]))].filter((at) => at < region[high] - eps);
      for (const at of cuts) {
        const before = cells.filter((cell) => cell[high] <= at + eps);
        const after = cells.filter((cell) => cell[low] >= at - eps);
        if (before.length > 0 && after.length > 0 && before.length + after.length === cells.length) {
          return (
            isGuillotineTiling(before, { ...region, [high]: at }) && isGuillotineTiling(after, { ...region, [low]: at })
          );
        }
      }
    }
    return false;
  }

  /**
   * Une forme en vignettes (ancien modèle de disposition) est-elle
   * exploitable ? De 1 à `MAX_LAYOUT_SLOTS` vignettes valides (`isValidPin()`),
   * qui PAVENT la zone — aucun chevauchement, surface totale égale à celle de la
   * zone (à un millième près : les millièmes d'un lien arrondissent) — et que le
   * solveur sait respecter (`isGuillotineTiling()`), avec une vignette
   * principale qui existe.
   * @param {unknown} cells
   * @param {unknown} main
   * @returns {boolean}
   */
  function isValidShapeGeometry(cells, main) {
    if (!Array.isArray(cells) || cells.length < 1 || cells.length > MAX_LAYOUT_SLOTS) return false;
    if (!Number.isInteger(main) || main < 0 || main >= cells.length) return false;
    if (!cells.every(isValidPin)) return false;

    let area = 0;
    for (let i = 0; i < cells.length; i++) {
      const a = cells[i];
      area += (a.x1 - a.x0) * (a.y1 - a.y0);
      for (let j = 0; j < i; j++) {
        const b = cells[j];
        const overlapX = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
        const overlapY = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
        if (overlapX > SHAPE_EDGE_TOLERANCE && overlapY > SHAPE_EDGE_TOLERANCE) return false;
      }
    }
    return Math.abs(area - 1) < 1e-3 && isGuillotineTiling(cells);
  }

  /**
   * Les épingles d'une forme en vignettes PAR EMPLACEMENT, prêtes pour une
   * disposition : la vignette principale à l'emplacement 0 (celui du stream
   * principal, qui démarre avec le son), puis les autres dans l'ordre de
   * lecture. Toutes les tuiles sont épinglées : la forme est exacte.
   * @param {Pin[]} cells
   * @param {number} main indice de la vignette principale dans `cells`
   * @returns {Record<number, Pin>}
   */
  function getShapeSlotPins(cells, main) {
    const normalized = normalizeShapeCells(cells);
    const others = normalized.filter((_, index) => index !== main).sort(compareReadingOrder);
    const pins = {};
    [normalized[main], ...others].forEach((pin, slot) => {
      pins[slot] = makePin(pin.x0, pin.y0, pin.x1, pin.y1);
    });
    return pins;
  }

  /**
   * Une disposition conseillée sous forme de disposition (forme seule,
   * identifiant `builtin:<key>`, nom traduit dans la langue courante).
   * @param {{key: string, cells: Pin[], main: number}} builtin
   * @returns {Layout}
   */
  function toBuiltinLayout(builtin) {
    return {
      id: `builtin:${builtin.key}`,
      name: t(`layout.builtin.${builtin.key}`),
      slots: builtin.cells.length,
      featured: 0,
      pins: getShapeSlotPins(builtin.cells, builtin.main),
      channels: null,
      builtin: true,
    };
  }

  /**
   * La disposition d'un identifiant : une disposition enregistrée, ou une
   * disposition conseillée (`builtin:<key>`).
   * @param {string|null|undefined} id
   * @returns {Layout|null}
   */
  function getLayoutById(id) {
    if (!id) return null;
    if (id.startsWith("builtin:")) {
      const builtin = BUILTIN_LAYOUTS.find((item) => `builtin:${item.key}` === id);
      return builtin ? toBuiltinLayout(builtin) : null;
    }
    return state.layouts.find((layout) => layout.id === id) || null;
  }

  /* ---- Conversion des anciennes dispositions favorites et anciens modèles ---- */

  /**
   * Une ancienne DISPOSITION FAVORITE (`{ name, channels, layout?: { featured,
   * pins } }`) en disposition avec streams. Ses chaînes étaient rangées dans
   * leur ordre d'affichage et ses étoiles à part ; les emplacements, eux,
   * donnaient les favoris d'abord : les chaînes sont donc remises dans l'ordre
   * des emplacements (favoris d'abord), ce qui garde ses tailles à leur place.
   * Une disposition trop ancienne pour retenir les tailles prend la
   * disposition automatique ; des tailles illisibles sont abandonnées.
   * @param {unknown} preset
   * @returns {Layout|null}
   */
  function convertLegacyPreset(preset) {
    if (preset === null || typeof preset !== "object" || !Array.isArray(preset.channels)) return null;
    const channels = preset.channels.filter((channel) => typeof channel === "string");
    const saved = preset.layout && typeof preset.layout === "object" ? preset.layout : {};
    const featured = Array.isArray(saved.featured)
      ? saved.featured.filter((channel) => channels.includes(channel)).slice(0, MAX_FEATURED_CHANNELS)
      : [];
    const ordered = [...featured, ...channels.filter((channel) => !featured.includes(channel))];
    const base = { id: preset.id, name: preset.name, slots: ordered.length, featured: featured.length, channels: ordered };
    return sanitizeLayout({ ...base, pins: saved.pins || {} }) || sanitizeLayout({ ...base, pins: {} });
  }

  /**
   * Un ancien MODÈLE DE DISPOSITION (`{ name, cells, main }`) en disposition
   * forme seule, toutes tuiles épinglées, sans étoile.
   * @param {unknown} template
   * @returns {Layout|null}
   */
  function convertLegacyTemplate(template) {
    if (template === null || typeof template !== "object" || !isValidShapeGeometry(template.cells, template.main)) {
      return null;
    }
    return sanitizeLayout({
      id: template.id,
      name: template.name,
      slots: template.cells.length,
      featured: 0,
      pins: getShapeSlotPins(template.cells, template.main),
      channels: null,
    });
  }

  /**
   * Convertit, une fois pour toutes, les dispositions favorites et les modèles
   * de disposition des versions précédentes (clés `streamwall:presets`,
   * `streamwall:templates` et `streamwall:activeTemplate`) en dispositions,
   * ajoutées à celles déjà là ; un nom pris par les deux reçoit un numéro.
   * Les anciennes clés sont ensuite effacées. Appelée par `loadInitialState()`.
   * @returns {boolean} vrai s'il y avait quelque chose à convertir
   */
  function migrateLegacyLayouts() {
    const read = (key) => {
      try {
        return localStorage.getItem(key);
      } catch (err) {
        return null;
      }
    };
    const parse = (text) => {
      try {
        return JSON.parse(text);
      } catch (err) {
        return null;
      }
    };
    const presetsText = read(LEGACY_STORAGE_KEY_PRESETS);
    const templatesText = read(LEGACY_STORAGE_KEY_TEMPLATES);
    const activeTemplate = read(LEGACY_STORAGE_KEY_ACTIVE_TEMPLATE);
    if (presetsText === null && templatesText === null && activeTemplate === null) return false;

    const presets = parse(presetsText);
    const templates = parse(templatesText);
    const converted = [
      ...(Array.isArray(presets) ? presets.map(convertLegacyPreset) : []),
      ...(Array.isArray(templates) ? templates.map(convertLegacyTemplate) : []),
    ].filter(Boolean);
    state.layouts = sanitizeLayouts([...state.layouts, ...converted]);

    // Le modèle appliqué (ou la disposition conseillée) le reste.
    if (activeTemplate && getLayoutById(activeTemplate)) {
      state.activeLayout = { id: activeTemplate, shapeOnly: true };
    }

    try {
      [LEGACY_STORAGE_KEY_PRESETS, LEGACY_STORAGE_KEY_TEMPLATES, LEGACY_STORAGE_KEY_ACTIVE_TEMPLATE].forEach((key) =>
        localStorage.removeItem(key)
      );
    } catch (err) {
      // localStorage indisponible : la conversion sera simplement refaite.
    }
    return true;
  }

  /* ---- Relever le mur, appliquer une disposition ---- */

  /**
   * Les streams affichés dans l'ordre des emplacements : les favoris actifs
   * d'abord (dans l'ordre de `state.featuredChannels`), puis les autres dans
   * l'ordre d'affichage — exactement comme `applyGridLayout()` les place.
   * @param {string[]} visible
   * @returns {string[]}
   */
  function getChannelsBySlot(visible) {
    const activeFeatured = isFeatureSplitActive(visible) ? getActiveFeaturedChannels(visible) : [];
    return [...activeFeatured, ...visible.filter((channel) => !activeFeatured.includes(channel))];
  }

  /**
   * Relève le mur tel qu'il est affiché : nombre de tuiles, streams mis en
   * avant (seulement s'ils comptent pour la forme, voir
   * `isFeatureSplitActive()`), tailles ajustées à la main mémorisées pour cette
   * combinaison (`manualLayouts`, COPIÉES : un redimensionnement ultérieur ne
   * doit pas modifier la disposition en douce) et streams dans l'ordre des
   * emplacements.
   * @returns {{slots: number, featured: number, pins: Record<number, Pin>, channels: string[]}|null}
   *   `null` sans aucun stream affiché
   */
  function captureWall() {
    const visible = getVisibleChannels();
    if (visible.length === 0) return null;
    const featured = isFeatureSplitActive(visible) ? getActiveFeaturedChannels(visible).length : 0;
    const manual = manualLayouts.get(getLayoutSignature(featured, visible.length));
    return {
      slots: visible.length,
      featured,
      pins: manual ? copyPins(manual) : {},
      channels: getChannelsBySlot(visible),
    };
  }

  /**
   * Écrit la forme d'une disposition dans `manualLayouts`, sous sa signature :
   * ses tailles (copiées) si elle en a, sinon rien — on retrouve alors la
   * disposition automatique. `delete` puis `set` : la combinaison repasse en
   * fin de liste, donc "récente" pour l'éviction (voir `saveManualLayouts()`).
   * @param {Layout} layout
   */
  function writeLayoutSizes(layout) {
    const signature = getSignatureOfLayout(layout);
    manualLayouts.delete(signature);
    if (hasCustomSizes(layout)) manualLayouts.set(signature, copyPins(layout.pins));
    saveManualLayouts();
  }

  /**
   * Applique une disposition AVEC ses streams, sans rien redessiner : ses
   * chaînes deviennent visibles dans leur ordre (une chaîne jamais ajoutée ici
   * est créée à la volée), les autres sont décochées sans être oubliées (même
   * sens que décocher une case de la liste), ses étoiles et ses tailles sont
   * rétablies.
   * @param {Layout} layout
   */
  function placeLayoutStreams(layout) {
    const { channels } = layout;
    const byName = new Map(state.entries.map((entry) => [entry.name, entry]));
    const rest = state.entries.filter((entry) => !channels.includes(entry.name));
    rest.forEach((entry) => {
      entry.visible = false;
    });
    state.entries = [
      ...channels.map((name) => {
        const entry = byName.get(name) || { name, visible: true };
        entry.visible = true;
        return entry;
      }),
      ...rest,
    ];
    state.featuredChannels = channels.slice(0, layout.featured);
    writeLayoutSizes(layout);
  }

  /**
   * Applique une disposition en FORME SEULE, sans rien redessiner :
   *  1. ordre de répartition : les streams affichés dans l'ordre de leurs
   *     emplacements (le principal d'abord, voir `getChannelsBySlot()`) ; à la
   *     suite, si besoin, les chaînes connues mais masquées, dans leur ordre ;
   *  2. les N premiers (N = nombre de tuiles) deviennent les streams affichés,
   *     DANS cet ordre ; tous les autres sont décochés (pas oubliés) ;
   *  3. les premiers d'entre eux prennent les étoiles de la disposition (les
   *     autres n'en ont plus), et sa forme est écrite (`writeLayoutSizes()`).
   * S'il manque des streams même en réaffichant tous les masqués, rien ne
   * change : une tuile vide laisserait un trou, ce que le mur ne fait jamais.
   * @param {Layout} layout
   * @returns {{ok: true, disabled: number, revived: number} | {ok: false, missing: number}}
   */
  function dispatchStreamsOnLayout(layout) {
    const ordered = getChannelsBySlot(getVisibleChannels());
    const hidden = state.entries.filter((entry) => !entry.visible).map((entry) => entry.name);
    const missing = layout.slots - ordered.length - hidden.length;
    if (missing > 0) return { ok: false, missing };

    const revived = hidden.slice(0, Math.max(0, layout.slots - ordered.length));
    const chosen = [...ordered.slice(0, layout.slots), ...revived];
    const disabled = Math.max(0, ordered.length - layout.slots);

    const byName = new Map(state.entries.map((entry) => [entry.name, entry]));
    const rest = state.entries.filter((entry) => !chosen.includes(entry.name));
    rest.forEach((entry) => {
      entry.visible = false;
    });
    state.entries = [
      ...chosen.map((name) => {
        const entry = byName.get(name);
        entry.visible = true;
        return entry;
      }),
      ...rest,
    ];
    state.featuredChannels = chosen.slice(0, layout.featured);
    writeLayoutSizes(layout);
    return { ok: true, disabled, revived: revived.length };
  }

  /**
   * Applique une disposition à l'ÉTAT seulement (aucun rendu) : avec ses
   * streams, ou en forme seule (voir l'en-tête de section), puis la retient
   * comme disposition appliquée. Utilisée telle quelle par `init()` pour une
   * disposition reçue par un lien, avant le premier rendu ; sinon par
   * `applyLayout()`.
   * @param {Layout} layout
   * @param {{shapeOnly?: boolean, remember?: boolean}} [options]
   *   `shapeOnly` : forme seule (forcé pour une disposition sans streams) ;
   *   `remember` : la retenir comme disposition appliquée (faux pour une
   *   disposition reçue par un lien mais pas enregistrée)
   * @returns {{ok: true, disabled: number, revived: number} | {ok: false, missing: number}}
   */
  function applyLayoutToState(layout, { shapeOnly = false, remember = true } = {}) {
    const asShape = shapeOnly || !layout.channels;
    let result;
    if (asShape) {
      result = dispatchStreamsOnLayout(layout);
    } else {
      placeLayoutStreams(layout);
      result = { ok: true, disabled: 0, revived: 0 };
    }
    if (result.ok) state.activeLayout = remember ? { id: layout.id, shapeOnly: asShape } : null;
    return result;
  }

  /**
   * Applique une disposition (clic sur son nom, sur une disposition conseillée,
   * « Appliquer à mes streams », « Rétablir ») : état, rendu, puis message dans
   * le panneau — streams décochés car en trop, streams masqués réaffichés pour
   * la remplir, ou, s'il manque des streams, combien en ajouter.
   * @param {Layout} layout
   * @param {{shapeOnly?: boolean}} [options]
   */
  function applyLayout(layout, { shapeOnly = false } = {}) {
    const result = applyLayoutToState(layout, { shapeOnly });
    if (!result.ok) {
      showLayoutsFeedback(
        t("layout.error.notEnough", { name: layout.name, slots: layout.slots, count: result.missing }),
        true
      );
      return;
    }
    // Redessine tout (streams, étoiles, adresse), enregistre, et met à jour la
    // section (applyGridLayout() rappelle updateLayoutsState()).
    applyEntriesChange();
    if (!el.modalOverlay.hidden) renderModalChannelsList();
    renderLayoutsList();

    const asShape = shapeOnly || !layout.channels;
    const parts = [t(asShape ? "layout.applied.shape" : "layout.applied", { name: layout.name })];
    if (result.disabled > 0) parts.push(t("layout.applied.disabled", { count: result.disabled }));
    if (result.revived > 0) parts.push(t("layout.applied.revived", { count: result.revived }));
    showLayoutsFeedback(parts.join(" "), false);
  }

  /**
   * La disposition appliquée en dernier, si l'écran a encore sa FORME : même
   * nombre de tuiles et même nombre d'étoiles qui comptent. Ajouter ou retirer
   * un stream, ou changer les étoiles, la suspend donc ; revenir à sa forme la
   * retrouve.
   * @param {string[]} [visibleChannels] - voir `getVisibleChannels()`.
   * @returns {Layout|null}
   */
  function getActiveLayout(visibleChannels) {
    const layout = state.activeLayout ? getLayoutById(state.activeLayout.id) : null;
    if (!layout) return null;
    const visible = visibleChannels || getVisibleChannels();
    const featured = isFeatureSplitActive(visible) ? getActiveFeaturedChannels(visible).length : 0;
    if (visible.length !== layout.slots || featured !== getEffectiveFeatured(layout)) return null;
    return layout;
  }

  /**
   * La disposition affichée (`getActiveLayout()`) a-t-elle été modifiée depuis
   * qu'on l'a appliquée : tailles des tuiles différentes, ou — si elle a été
   * appliquée avec ses streams — streams différents ou à d'autres places ?
   * @param {Layout} layout
   * @param {string[]} visible
   * @returns {boolean}
   */
  function isLayoutModified(layout, visible) {
    const current = manualLayouts.get(getSignatureOfLayout(layout)) || {};
    if (!samePins(current, layout.pins)) return true;
    if (layout.channels && state.activeLayout && !state.activeLayout.shapeOnly) {
      return getChannelsBySlot(visible).join("/") !== layout.channels.join("/");
    }
    return false;
  }

  /* ---- Enregistrer, mettre à jour, renommer, supprimer ---- */

  /**
   * Résumé d'une disposition pour les messages : « 4 streams, 1 mis en avant,
   * tailles ajustées » / « forme seule : 4 tuiles… ».
   * @param {Layout} layout
   * @returns {string}
   */
  function describeLayout(layout) {
    const parts = [t(layout.channels ? "layout.detail.streams" : "layout.detail.tiles", { count: layout.slots })];
    const featured = getEffectiveFeatured(layout);
    if (featured > 0) parts.push(t("layout.detail.featured", { count: featured }));
    if (hasCustomSizes(layout)) parts.push(t("layout.detail.sizes"));
    const details = parts.join(", ");
    return layout.channels ? details : t("layout.detail.shapeOnly", { details });
  }

  /**
   * « Enregistrer » : le mur AFFICHÉ devient une disposition — sa
   * forme, et ses streams si « Retenir les streams » est cochée. Un nom déjà
   * pris (sans tenir compte de la casse) met à jour la disposition de ce nom.
   * Elle devient la disposition affichée, sans que rien ne bouge.
   */
  function saveLayoutFromWall() {
    const name = cleanLayoutName(el.layoutNameInput.value);
    if (!name) {
      showLayoutsFeedback(t("layout.error.name"), true);
      el.layoutNameInput.focus();
      return;
    }
    const wall = captureWall();
    if (!wall) {
      showLayoutsFeedback(t("layout.error.noStream"), true);
      return;
    }

    const withStreams = el.layoutKeepStreams.checked;
    const data = { ...wall, channels: withStreams ? wall.channels : null };
    let layout = state.layouts.find((item) => item.name.toLowerCase() === name.toLowerCase()) || null;
    const isUpdate = Boolean(layout);
    if (layout) {
      Object.assign(layout, data, { name });
    } else {
      layout = { id: generateLayoutId(), name, ...data };
      state.layouts.push(layout);
    }
    state.activeLayout = { id: layout.id, shapeOnly: !withStreams };
    persistState();

    el.layoutNameInput.value = "";
    renderLayoutsList();
    updateLayoutsState();
    showLayoutsFeedback(
      t(isUpdate ? "layout.updated.with" : "layout.saved", { name, details: describeLayout(layout) }),
      false
    );
  }

  /**
   * « Mettre à jour » (barre de la disposition affichée) : la disposition
   * affichée prend les tailles actuelles du mur, et ses streams actuels si
   * elle a été appliquée avec eux. Sa forme (tuiles, étoiles) est forcément la
   * même : sinon, elle ne serait plus « affichée ».
   */
  function updateActiveLayoutFromWall() {
    const layout = getActiveLayout();
    const wall = captureWall();
    if (!layout || layout.builtin || !wall) return;
    layout.pins = wall.pins;
    if (layout.channels && !state.activeLayout.shapeOnly) layout.channels = wall.channels;
    persistState();
    renderLayoutsList();
    updateLayoutsState();
    showLayoutsFeedback(t("layout.updated", { name: layout.name }), false);
  }

  /** « Rétablir » (barre de la disposition affichée) : la réapplique telle
   *  qu'elle a été enregistrée, de la même façon qu'elle avait été appliquée. */
  function restoreActiveLayout() {
    const layout = getActiveLayout();
    if (layout) applyLayout(layout, { shapeOnly: state.activeLayout.shapeOnly });
  }

  /**
   * Renomme une disposition. Refuse un nom vide ou déjà pris par une AUTRE
   * disposition (sans tenir compte de la casse).
   * @param {string} id
   * @param {string} rawName
   * @returns {boolean} vrai si le nom a été accepté (même inchangé)
   */
  function renameLayout(id, rawName) {
    const layout = state.layouts.find((item) => item.id === id);
    const name = cleanLayoutName(rawName);
    if (!layout) return true;
    if (!name) {
      showLayoutsFeedback(t("layout.error.name"), true);
      return false;
    }
    const other = state.layouts.find((item) => item !== layout && item.name.toLowerCase() === name.toLowerCase());
    if (other) {
      showLayoutsFeedback(t("layout.error.duplicate", { name: other.name }), true);
      return false;
    }
    if (layout.name !== name) {
      layout.name = name;
      persistState();
      showLayoutsFeedback(t("layout.renamed", { name }), false);
    }
    return true;
  }

  /**
   * Supprime une disposition. Le mur ne bouge pas (sa forme reste une
   * disposition ajustée comme une autre, que « Réinitialiser la vue » efface) ;
   * elle n'est simplement plus signalée comme affichée.
   * @param {string} id
   */
  function deleteLayout(id) {
    const layout = state.layouts.find((item) => item.id === id);
    if (!layout) return;
    state.layouts = state.layouts.filter((item) => item !== layout);
    if (state.activeLayout && state.activeLayout.id === id) state.activeLayout = null;
    if (renamingLayoutId === id) renamingLayoutId = null;
    persistState();
    renderLayoutsList();
    updateLayoutsState();
    showLayoutsFeedback(t("layout.deleted", { name: layout.name }), false);
  }

  /* ---- Vignettes ---- */

  /**
   * Taille de la zone vidéo (en pixels) sur laquelle dessiner une vignette :
   * celle du dernier calcul, sinon celle de la zone, sinon (zone masquée, aucun
   * stream affiché) un écran 16:9 type.
   * @returns {{width: number, height: number}}
   */
  function getLayoutZoneSize() {
    if (currentLayout) return { width: currentLayout.width, height: currentLayout.height };
    const { width, height } = getInnerSize(el.playersGrid);
    return width > 0 && height > 0 ? { width, height } : { width: 1600, height: 900 };
  }

  /**
   * Les tuiles d'une disposition, par emplacement, en fractions de la zone :
   * exactement ses épingles si toutes les tuiles le sont, sinon le calcul
   * qu'elle produirait à l'écran (section 5), sur la zone actuelle.
   * @param {Layout} layout
   * @returns {Pin[]}
   */
  function getLayoutCells(layout) {
    const pinned = Object.keys(layout.pins).length;
    if (pinned === layout.slots) return pinsToArray(layout.pins, layout.slots);
    const { width, height } = getLayoutZoneSize();
    const pins = pinned > 0 ? layout.pins : getDefaultPins(getEffectiveFeatured(layout), layout.slots, width, height);
    const { cells } = solveLayout(pinsToArray(pins, layout.slots), width, height);
    return cells.map((cell) => cellToPin(cell, width, height));
  }

  /**
   * Petite image (SVG) d'une disposition : une vignette par tuile, la
   * principale (emplacement 0) en violet, le second stream mis en avant en
   * violet plus pâle (voir `.layout-thumb` dans style.css). Purement décorative
   * (`aria-hidden`) : le bouton qui la contient porte le nom accessible.
   * @param {Layout} layout
   * @returns {SVGSVGElement}
   */
  function createLayoutThumbnail(layout) {
    const ns = "http://www.w3.org/2000/svg";
    const width = 160;
    const height = 90;
    const gap = 1.5;
    const featured = getEffectiveFeatured(layout);
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("class", "layout-thumb");
    getLayoutCells(layout).forEach((cell, slot) => {
      const rect = document.createElementNS(ns, "rect");
      rect.setAttribute("x", (cell.x0 * width + gap).toFixed(2));
      rect.setAttribute("y", (cell.y0 * height + gap).toFixed(2));
      rect.setAttribute("width", Math.max(0, (cell.x1 - cell.x0) * width - 2 * gap).toFixed(2));
      rect.setAttribute("height", Math.max(0, (cell.y1 - cell.y0) * height - 2 * gap).toFixed(2));
      rect.setAttribute("rx", "2.5");
      let className = "layout-thumb-cell";
      if (slot === 0) className += " is-main";
      else if (slot < featured) className += " is-featured";
      rect.setAttribute("class", className);
      svg.appendChild(rect);
    });
    return svg;
  }

  /* ---- Les dispositions dans la fenêtre « Changer les streams » ---- */

  /*
   * La fenêtre du bouton « + » contient, sous la liste des chaînes, la section
   * des dispositions (#modal-layouts). De haut en bas :
   *  - « Réorganiser le mur » (hors mode Réorganiser) : ferme la fenêtre et
   *    passe en mode Réorganiser, pour redimensionner les tuiles ;
   *  - la DISPOSITION AFFICHÉE (#layouts-status), quand l'écran a la forme de
   *    la dernière appliquée : « affichée », ou « modifiée » avec « Mettre à
   *    jour » et « Rétablir » (`updateLayoutsState()`) ;
   *  - ENREGISTRER : nom, case « Retenir les streams », bouton ;
   *  - MES DISPOSITIONS (`renderLayoutsList()`) : vignette, nom (un clic
   *    l'applique), streams ou « forme seule », « Appliquer à mes streams »
   *    (dispositions avec streams), renommer, partager, supprimer ;
   *  - les DISPOSITIONS CONSEILLÉES (`renderLayoutsGallery()`), appliquées en
   *    forme seule.
   * Leurs messages s'affichent dans le pied de la fenêtre, à côté de
   * « Valider » (#layouts-feedback) : il reste visible quand la fenêtre défile.
   * Rien n'est perdu à la fermeture : la disposition affichée reste retenue, et
   * « Mettre à jour » est là à la prochaine ouverture.
   */

  /**
   * Disposition dont le nom est en cours de modification dans la liste
   * (bouton « Renommer »), ou `null`.
   * @type {string|null}
   */
  let renamingLayoutId = null;

  /** Message des dispositions (disposition appliquée, enregistrée, erreur…),
   *  dans le pied de la fenêtre. */
  function showLayoutsFeedback(message, isError) {
    el.layoutsFeedback.textContent = message;
    el.layoutsFeedback.hidden = false;
    el.layoutsFeedback.classList.toggle("modal-message--error", isError);
    el.layoutsFeedback.classList.toggle("modal-message--success", !isError);
  }

  function hideLayoutsFeedback() {
    el.layoutsFeedback.hidden = true;
    el.layoutsFeedback.classList.remove("modal-message--error", "modal-message--success");
  }

  /** Icônes (SVG fixes) des boutons d'une ligne de la liste. */
  const LAYOUT_ROW_ICONS = {
    shape: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"
        stroke-linejoin="round" stroke-linecap="round">
        <rect x="3.5" y="4.5" width="17" height="15" rx="1.5" stroke-dasharray="2.6 2.2" />
        <path d="M12 4.5v15M12 12h8.5" />
      </svg>`,
    rename: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"
        stroke-linecap="round" stroke-linejoin="round">
        <path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4" />
      </svg>`,
    share: `<svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M9 15l6-6M10.5 7.5l1-1a3.5 3.5 0 015 5l-1 1M13.5 16.5l-1 1a3.5 3.5 0 01-5-5l1-1"
          fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
      </svg>`,
  };

  /**
   * Liste des dispositions enregistrées (« Mes dispositions »). Le gabarit de
   * chaque ligne ne contient QUE de la structure fixe : le nom (texte libre
   * saisi par l'utilisateur) et tous les libellés sont posés ensuite par
   * `textContent` / `setAttribute`, qui n'interprètent jamais de HTML — aucune
   * injection possible, et les textes suivent la langue courante. La
   * disposition affichée est signalée (`is-active`, `aria-current`).
   */
  function renderLayoutsList() {
    el.layoutsList.innerHTML = "";
    el.layoutsCount.textContent = state.layouts.length > 0 ? `(${state.layouts.length})` : "";

    if (state.layouts.length === 0) {
      const empty = document.createElement("li");
      empty.className = "layouts-empty";
      empty.textContent = t("layout.empty");
      el.layoutsList.appendChild(empty);
      return;
    }

    state.layouts.forEach((layout) => {
      const row = document.createElement("li");
      row.className = "layout-item";
      row.dataset.layoutId = layout.id;
      row.innerHTML = `
        <span class="layout-item-thumb"></span>
        <button type="button" class="layout-item-apply">
          <span class="layout-item-name"></span>
          <span class="layout-item-meta"></span>
        </button>
        ${layout.channels ? `<button type="button" class="layout-item-btn layout-item-shape">${LAYOUT_ROW_ICONS.shape}</button>` : ""}
        <button type="button" class="layout-item-btn layout-item-rename">${LAYOUT_ROW_ICONS.rename}</button>
        <button type="button" class="layout-item-btn layout-item-share">${LAYOUT_ROW_ICONS.share}</button>
        <button type="button" class="layout-item-delete">×</button>
      `;
      row.querySelector(".layout-item-thumb").appendChild(createLayoutThumbnail(layout));

      const applyButton = row.querySelector(".layout-item-apply");
      row.querySelector(".layout-item-name").textContent = layout.name;
      const meta = row.querySelector(".layout-item-meta");
      if (layout.channels) {
        meta.textContent = layout.channels.join(", ");
        applyButton.title = t("layout.apply.streams", { channels: layout.channels.join(", ") });
      } else {
        meta.textContent = t("layout.meta.shape", { count: layout.slots });
        meta.classList.add("is-shape");
        applyButton.title = t("layout.apply.shape", { count: layout.slots });
      }
      applyButton.addEventListener("click", () => applyLayout(layout));

      const shapeButton = row.querySelector(".layout-item-shape");
      if (shapeButton) {
        shapeButton.setAttribute("aria-label", t("layout.applyShape", { name: layout.name }));
        shapeButton.title = t("layout.applyShape.title");
        shapeButton.addEventListener("click", () => applyLayout(layout, { shapeOnly: true }));
      }

      const renameButton = row.querySelector(".layout-item-rename");
      renameButton.setAttribute("aria-label", t("layout.rename", { name: layout.name }));
      renameButton.title = t("layout.rename.title");
      renameButton.addEventListener("click", () => startLayoutRename(row, layout));

      const shareButton = row.querySelector(".layout-item-share");
      shareButton.setAttribute("aria-label", t("layout.share", { name: layout.name }));
      shareButton.title = t("layout.share.title");
      shareButton.addEventListener("click", () => copyShareLink(buildLayoutShareUrl(layout)));

      const deleteButton = row.querySelector(".layout-item-delete");
      deleteButton.setAttribute("aria-label", t("layout.delete", { name: layout.name }));
      deleteButton.title = t("layout.delete.title");
      deleteButton.addEventListener("click", () => deleteLayout(layout.id));

      el.layoutsList.appendChild(row);
      if (renamingLayoutId === layout.id) startLayoutRename(row, layout);
    });
    updateLayoutsState();
  }

  /**
   * « Renommer » : le nom devient un champ de saisie, à sa place. Entrée (ou
   * quitter le champ) valide, Échap annule ; un nom refusé (vide, déjà pris)
   * laisse le champ ouvert avec un message.
   * @param {HTMLLIElement} row
   * @param {Layout} layout
   */
  function startLayoutRename(row, layout) {
    renamingLayoutId = layout.id;
    const applyButton = row.querySelector(".layout-item-apply");
    const input = document.createElement("input");
    input.type = "text";
    input.className = "modal-add-input layout-item-rename-input";
    input.maxLength = LAYOUT_NAME_MAX_LENGTH;
    input.autocomplete = "off";
    input.value = layout.name;
    input.setAttribute("aria-label", t("layout.rename.input", { name: layout.name }));
    applyButton.replaceWith(input);
    row.classList.add("is-renaming");
    input.focus();
    input.select();

    let done = false;
    const finish = (commit) => {
      if (done) return;
      if (commit && !renameLayout(layout.id, input.value)) {
        input.focus();
        return;
      }
      done = true;
      renamingLayoutId = null;
      renderLayoutsList();
      const renamed = el.layoutsList.querySelector(`[data-layout-id="${CSS.escape(layout.id)}"] .layout-item-rename`);
      if (renamed && document.activeElement === document.body) renamed.focus();
    };
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        finish(true);
      } else if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        finish(false);
      }
    });
    // Quitter le champ valide, sauf s'il est retiré parce que la liste est
    // reconstruite (le panneau se ferme, une autre ligne est renommée…).
    input.addEventListener("blur", () => {
      if (input.isConnected) finish(true);
    });
  }

  /**
   * Galerie des dispositions conseillées : un bouton par forme, avec sa
   * vignette et son libellé. Construite à la première ouverture du panneau (et
   * refaite au changement de langue) : la disposition affichée n'est ensuite que
   * mise en valeur (`updateLayoutsState()`), pour ne pas recréer — et faire
   * perdre le focus à — un bouton qu'on vient de cliquer.
   */
  function renderLayoutsGallery() {
    el.layoutsGallery.innerHTML = "";
    BUILTIN_LAYOUTS.forEach((builtin) => {
      const layout = toBuiltinLayout(builtin);
      const button = document.createElement("button");
      button.type = "button";
      button.className = "layouts-gallery-item";
      button.dataset.layoutId = layout.id;
      button.setAttribute("aria-pressed", "false");
      button.setAttribute("aria-label", t("layout.gallery.item", { label: layout.name, count: layout.slots }));
      button.title = button.getAttribute("aria-label");
      button.appendChild(createLayoutThumbnail(layout));
      const caption = document.createElement("span");
      caption.className = "layouts-gallery-label";
      caption.textContent = layout.name;
      button.appendChild(caption);
      // Le nom est recalculé au clic : la langue a pu changer depuis.
      button.addEventListener("click", () => applyLayout(toBuiltinLayout(builtin)));
      el.layoutsGallery.appendChild(button);
    });
  }

  /**
   * Met la section des dispositions à jour selon le mur : la barre de la
   * disposition affichée (affichée / modifiée, « Mettre à jour », « Rétablir »),
   * la ligne ou la disposition conseillée qui lui correspond, et le bouton
   * « Réorganiser le mur ». Appelée par `applyGridLayout()` à chaque calcul
   * (rien à faire tant que la fenêtre est fermée) : cocher ou décocher un
   * stream dans la liste juste au-dessus met donc la barre à jour aussitôt.
   * @param {string[]} [visibleChannels] - voir `getVisibleChannels()`.
   */
  function updateLayoutsState(visibleChannels) {
    if (el.modalOverlay.hidden) return;
    const visible = visibleChannels || getVisibleChannels();
    const active = getActiveLayout(visible);
    const activeId = active ? active.id : null;
    const modified = active ? isLayoutModified(active, visible) : false;

    el.layoutsStatus.hidden = !active;
    if (active) {
      let key = "layout.status.shown";
      if (modified) key = active.builtin ? "layout.status.modifiedBuiltin" : "layout.status.modified";
      el.layoutsStatusText.textContent = t(key, { name: active.name });
      el.layoutsStatus.classList.toggle("is-modified", modified);
      el.layoutsUpdateBtn.hidden = !modified || Boolean(active.builtin);
      el.layoutsRestoreBtn.hidden = !modified;
    }

    el.layoutsList.querySelectorAll(".layout-item").forEach((row) => {
      const isActive = row.dataset.layoutId === activeId;
      row.classList.toggle("is-active", isActive);
      const button = row.querySelector(".layout-item-apply");
      if (button) {
        if (isActive) button.setAttribute("aria-current", "true");
        else button.removeAttribute("aria-current");
      }
    });
    el.layoutsGallery.querySelectorAll(".layouts-gallery-item").forEach((button) => {
      const pressed = String(button.dataset.layoutId === activeId);
      if (button.getAttribute("aria-pressed") !== pressed) button.setAttribute("aria-pressed", pressed);
    });

    el.layoutsReorderBtn.hidden = state.reorderMode || visible.length === 0;
  }

  /**
   * « Réorganiser le mur » (à droite du titre de la rubrique, visible même
   * repliée, hors mode Réorganiser) : ferme la fenêtre et passe en mode
   * Réorganiser, où l'on redimensionne les tuiles ; il suffit ensuite de
   * rouvrir la fenêtre pour enregistrer. C'est la seule entrée dans ce mode.
   * Le focus va au bouton « Terminer » du menu, qui vient d'apparaître et en
   * sort.
   */
  function enterReorderModeFromLayouts() {
    closeModal();
    if (!state.reorderMode) {
      state.reorderMode = true;
      updateReorderModeUI();
      persistState();
    }
    el.btnFinishReorder.focus();
  }

  /**
   * Déplie ou replie la rubrique des dispositions (son titre est un bouton,
   * `aria-expanded`). Elle est repliée à chaque ouverture de la fenêtre
   * (`openModal()`) : la fenêtre s'ouvre sur la liste des chaînes.
   * @param {boolean} expanded
   */
  function setLayoutsExpanded(expanded) {
    el.layoutsToggle.setAttribute("aria-expanded", String(expanded));
    el.layoutsBody.hidden = !expanded;
  }

  /**
   * Clic sur le titre « Dispositions ». Dépliée, la rubrique est amenée en
   * haut de la fenêtre (si elle défile) : son contenu, plus haut que la place
   * restante, serait sinon en partie sous le pied de la fenêtre.
   */
  function toggleLayoutsSection() {
    const expand = el.layoutsToggle.getAttribute("aria-expanded") !== "true";
    setLayoutsExpanded(expand);
    if (expand) {
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.modalLayouts.scrollIntoView({ block: "start", behavior: smooth ? "smooth" : "auto" });
    }
  }

  /* ---- Partage d'une disposition par un lien ---- */

  /**
   * Construit une adresse de partage : celle du site (`location.origin` +
   * `location.pathname`, SANS le hash ni les paramètres courants), suivie des
   * paramètres demandés et, s'il y a des chaînes, d'un hash
   * `#chaine1/chaine2/...` (même format que `writeChannelsToHash()`). Quand le
   * site est dans une langue autre que le français, le lien porte en tête
   * `?lang=xx` : il s'ouvre dans la langue de celui qui le partage (le
   * destinataire peut ensuite la changer avec le bouton de langue).
   * `URLSearchParams` se charge d'encoder les valeurs (le nom d'une disposition
   * est du texte libre).
   * @param {Record<string, string>} params paramètres à ajouter
   * @param {string[]|null} channels chaînes du hash, ou `null` pour aucun hash
   * @returns {string}
   */
  function buildShareUrl(params, channels) {
    const query = new URLSearchParams();
    const language = i18n.getLanguage();
    if (language !== i18n.DEFAULT_LANGUAGE) query.set("lang", language);
    Object.entries(params).forEach(([key, value]) => query.set(key, value));
    const search = query.toString();
    const hash = channels ? `#${channels.join("/")}` : "";
    return `${window.location.origin}${window.location.pathname}${search ? `?${search}` : ""}${hash}`;
  }

  /**
   * Une épingle en texte pour un lien de partage : ses quatre bords en
   * MILLIÈMES de la zone, séparés par des points (`0.0.667.667`). Le millième
   * suffit largement (un pixel environ sur un écran de 1920 px), et deux
   * vignettes qui partagent un bord l'arrondissent pareil.
   * @param {Pin} pin
   * @returns {string}
   */
  function encodePin(pin) {
    return [pin.x0, pin.y0, pin.x1, pin.y1].map((value) => Math.round(value * 1000)).join(".");
  }

  /**
   * Inverse de `encodePin()`.
   * @param {string} text
   * @returns {Pin|null} `null` si le texte n'est pas une épingle valide
   */
  function decodePin(text) {
    const parts = String(text).split(".");
    if (parts.length !== 4 || !parts.every((part) => /^\d{1,4}$/.test(part))) return null;
    const [x0, y0, x1, y1] = parts.map((part) => Number(part) / 1000);
    const pin = makePin(x0, y0, x1, y1);
    return isValidPin(pin) ? pin : null;
  }

  /**
   * Tailles d'une disposition pour un lien : `emplacement-x0.y0.x1.y1`
   * (millièmes, voir `encodePin()`), séparées par `_`.
   * @param {Record<number, Pin>} pins
   * @returns {string}
   */
  function encodeSizes(pins) {
    return Object.entries(pins)
      .map(([slot, pin]) => `${slot}-${encodePin(pin)}`)
      .join("_");
  }

  /**
   * Inverse de `encodeSizes()`.
   * @param {string|null} text
   * @returns {Record<number, Pin>|null} `null` si illisible
   */
  function decodeSizes(text) {
    const pins = {};
    const items = (text || "").split("_").filter((item) => item !== "");
    for (const item of items) {
      const match = /^(\d+)-(.+)$/.exec(item);
      const pin = match ? decodePin(match[2]) : null;
      if (!pin || match[1] in pins) return null;
      pins[match[1]] = pin;
    }
    return pins;
  }

  /** Paramètres d'adresse qu'un lien de partage peut porter en plus de `lang`
   *  (actuels et anciens) : ils sont retirés de l'adresse une fois lus (voir
   *  `importSharedLayoutFromUrl()`). */
  const SHARE_PARAMS = ["shape", "stars", "sizes", "name", "template", "main"];

  /**
   * Lien de partage d'une disposition :
   *  - AVEC streams : ses chaînes dans le hash (dans l'ordre des
   *    emplacements), `stars` (les rangs des streams mis en avant : `0.1`),
   *    `sizes` (voir `encodeSizes()`, vide pour la disposition automatique) et
   *    `name`. Même format que les liens des anciennes dispositions favorites,
   *    qui s'ouvrent donc toujours ;
   *  - FORME SEULE : pas de hash, `shape=<tuiles>.<étoiles>`, `sizes` (si elle
   *    en a) et `name` ; elle s'applique aux streams de celui qui l'ouvre.
   * @param {Layout} layout
   * @returns {string}
   */
  function buildLayoutShareUrl(layout) {
    const sizes = encodeSizes(layout.pins);
    if (layout.channels) {
      const stars = layout.channels.slice(0, layout.featured).map((_, rank) => rank);
      return buildShareUrl({ stars: stars.join("."), sizes, name: layout.name }, layout.channels);
    }
    const params = { shape: `${layout.slots}.${layout.featured}` };
    if (sizes) params.sizes = sizes;
    params.name = layout.name;
    return buildShareUrl(params, null);
  }

  /**
   * Ajoute une disposition reçue (lien, fichier de configuration), ou retrouve
   * celle qui est déjà exactement la même (ouvrir deux fois le même lien n'en
   * crée pas deux). Un nom déjà pris par une AUTRE disposition reçoit un numéro
   * (« Soirée (2) ») plutôt que d'écraser celle de l'utilisateur.
   * @param {Layout} data disposition déjà nettoyée (`sanitizeLayout()`)
   * @returns {{layout: Layout, added: boolean}}
   */
  function importLayout(data) {
    const channelsKey = (layout) => (layout.channels ? layout.channels.join("/") : null);
    const same = state.layouts.find(
      (layout) =>
        layout.slots === data.slots &&
        layout.featured === data.featured &&
        channelsKey(layout) === channelsKey(data) &&
        samePins(layout.pins, data.pins, 1.5e-3)
    );
    if (same) return { layout: same, added: false };
    const layout = { ...data, id: generateLayoutId(), name: getFreeLayoutName(data.name) };
    state.layouts.push(layout);
    return { layout, added: true };
  }

  /**
   * Forme seule portée par un lien : `shape` + `sizes`, ou un ancien lien de
   * modèle (`template` + `main`, toutes les vignettes en millièmes).
   * @param {URLSearchParams} params
   * @param {string} name
   * @returns {Layout|null} `null` si illisible
   */
  function readSharedShape(params, name) {
    if (params.has("template")) {
      const cells = (params.get("template") || "").split("_").map(decodePin);
      const main = Number(params.get("main"));
      if (cells.some((cell) => !cell) || !isValidShapeGeometry(cells, main)) return null;
      return sanitizeLayout({ name, slots: cells.length, featured: 0, pins: getShapeSlotPins(cells, main), channels: null });
    }
    const match = /^(\d+)\.(\d)$/.exec(params.get("shape") || "");
    const pins = decodeSizes(params.get("sizes"));
    if (!match || !pins) return null;
    return sanitizeLayout({ name, slots: Number(match[1]), featured: Number(match[2]), pins, channels: null });
  }

  /**
   * À l'ouverture de la page, lit la disposition qu'un lien de partage porte
   * éventuellement dans son adresse, l'applique, puis retire ces paramètres de
   * l'adresse (`history.replaceState`) : recharger la page ne doit pas la
   * réappliquer par-dessus ce que l'utilisateur a changé depuis.
   *  - FORME SEULE (`shape`, ou ancien `template`) : ajoutée aux dispositions
   *    de ce navigateur (`importLayout()`), puis appliquée aux streams affichés
   *    (ceux du hash du lien s'il en a, sinon ceux de l'utilisateur) ; s'il
   *    manque des streams, elle est seulement ajoutée, et un message le dit.
   *  - AVEC STREAMS (`stars` / `sizes`, avec les chaînes du hash) : la
   *    disposition des tuiles est appliquée à ces chaînes ; si le lien a un
   *    nom (liens actuels), elle est aussi ajoutée aux dispositions. Les rangs
   *    de `stars` peuvent être quelconques (anciens liens) : les chaînes sont
   *    remises dans l'ordre des emplacements, favoris d'abord.
   * Un paramètre illisible (lien abîmé ou modifié) est ignoré avec un message :
   * les streams du lien, eux, s'affichent quand même.
   * Appelée par `init()` après le chargement de l'état et des tailles, AVANT le
   * premier rendu : elle ne fait que modifier l'état.
   */
  function importSharedLayoutFromUrl() {
    let params;
    try {
      params = new URLSearchParams(window.location.search);
    } catch (err) {
      return;
    }
    const hasShape = params.has("shape") || params.has("template");
    const hasStreamsLayout = params.has("stars") || params.has("sizes");
    if (!hasShape && !hasStreamsLayout) return;

    try {
      const url = new URL(window.location.href);
      SHARE_PARAMS.forEach((key) => url.searchParams.delete(key));
      history.replaceState(history.state, "", url.pathname + url.search + url.hash);
    } catch (err) {
      // Adresse non modifiable (aperçu, iframe sandboxée…) : sans importance.
    }

    const sharedName = cleanLayoutName(params.get("name") || "");

    if (hasShape) {
      const data = readSharedShape(params, sharedName || t("layout.shared.defaultName"));
      if (!data) {
        showToast(t("share.invalid"));
        return;
      }
      const { layout } = importLayout(data);
      const result = applyLayoutToState(layout, { shapeOnly: true });
      persistState();
      showToast(
        result.ok
          ? t("share.shape.applied", { name: layout.name })
          : t("share.shape.saved", { name: layout.name, count: result.missing })
      );
      return;
    }

    // Disposition avec streams : n'a de sens qu'avec les chaînes du hash,
    // auxquelles se rapportent ses rangs et ses emplacements.
    const channels = readChannelsFromHash();
    if (channels.length === 0 || channels.join("/") !== getVisibleChannels().join("/")) return;
    const ranks = (params.get("stars") || "").split(".").filter((part) => part !== "");
    const featured = ranks.map((rank) => (/^\d+$/.test(rank) ? channels[Number(rank)] : undefined));
    const pins = decodeSizes(params.get("sizes"));
    const ordered = [...featured, ...channels.filter((channel) => !featured.includes(channel))];
    const data =
      featured.every(Boolean) && pins
        ? sanitizeLayout({
            name: sharedName || t("layout.shared.defaultName"),
            slots: ordered.length,
            featured: featured.length,
            pins,
            channels: ordered,
          })
        : null;
    if (!data) {
      showToast(t("share.invalid"));
      return;
    }
    if (sharedName) {
      const { layout } = importLayout(data);
      applyLayoutToState(layout);
      showToast(t("share.layout.saved", { name: layout.name }));
    } else {
      applyLayoutToState(data, { remember: false });
      showToast(t("share.layout.applied"));
    }
    persistState();
  }

  /* ==========================================================================
   * 12. MODALE "CHANGER LES STREAMS" ET TRANSFERT DE LA CONFIGURATION
   * ========================================================================== */

  function openModal() {
    setLayoutsExpanded(false);
    renderModalChannelsList();
    renderKnownChannelsDatalist();
    hideModalAddError();
    hideConfigFeedback();
    hideLayoutsFeedback();
    // Dispositions conseillées : construites à la première ouverture.
    if (el.layoutsGallery.childElementCount === 0) renderLayoutsGallery();
    // Lien de configuration prêt pour le clic sur « Copier le lien ».
    prepareConfigLink().catch(() => {});
    el.modalOverlay.hidden = false;
    // Après l'affichage : la liste met aussi à jour la disposition affichée
    // (`updateLayoutsState()`, sans effet tant que la fenêtre est fermée).
    renderLayoutsList();
    el.modalOverlay.querySelector(".modal").scrollTop = 0;
    el.modalAddInput.focus();
    // Badges « LIVE » de la liste des chaînes (section 10) : vérifiés à
    // l'ouverture (après `hidden = false` : toutes les chaînes sont alors
    // concernées), puis revérifiés tant que la fenêtre reste ouverte.
    syncLiveStatusPolling();
  }

  function closeModal() {
    // Un renommage en cours est abandonné (la liste sera reconstruite à la
    // prochaine ouverture).
    renamingLayoutId = null;
    el.modalOverlay.hidden = true;
    // Les revérifications s'arrêtent, sauf si le mur suit les lives (case
    // "Enlever les streams hors ligne", ajout automatique) : elles se
    // limitent alors aux chaînes concernées.
    syncLiveStatusPolling();
  }

  /**
   * La touche Échap ferme la modale "Changer les streams", comme le bouton
   * « Valider » et un clic sur le fond assombri (le focus n'est pas rendu à
   * l'élément qui l'a ouverte, comme pour ces deux autres moyens de la
   * fermer). Même geste que pour la fenêtre d'aide (section 14). La fenêtre
   * d'import, ouverte par-dessus, passe avant.
   * @param {KeyboardEvent} event
   */
  function onModalKeyDown(event) {
    if (event.key === "Escape" && !el.modalOverlay.hidden && el.importOverlay.hidden) {
      event.preventDefault();
      closeModal();
    }
  }

  /* ---- Transférer la configuration vers un autre navigateur ---- */

  /*
   * Tout ce que StreamWall retient est propre à CE navigateur (localStorage).
   * Le bas de la fenêtre "Changer les streams" permet de l'emporter ailleurs :
   *  - « Copier le lien » : un lien `#config=…` qui contient TOUTE la
   *    configuration, compressée (`encodeConfigForUrl()`) ; l'ouvrir dans un
   *    autre navigateur propose de l'importer. Elle est dans le HASH, qui n'est
   *    jamais envoyé au serveur ;
   *  - « Télécharger » : la même chose dans un fichier .json lisible ;
   *  - « Importer… » : relit un tel fichier.
   * La configuration comprend les chaînes (et celles affichées), les
   * dispositions enregistrées et la disposition affichée, les streams mis en
   * avant, les tailles ajustées à la main, les réglages du chat, le suivi des
   * lives (case "Enlever les streams hors ligne", chaînes en ajout
   * automatique), le mode Réorganiser, le thème et la langue
   * (`buildConfigPayload()`).
   * Avant d'importer, une petite fenêtre (#import-overlay) résume ce qu'elle
   * contient et propose de REMPLACER la configuration de ce navigateur (écrite
   * telle quelle, puis la page est rechargée) ou d'y AJOUTER ce qui manque
   * (chaînes et dispositions, sans rien retirer ni changer les réglages).
   * Une configuration reçue est une donnée extérieure : tout est nettoyé
   * (`sanitizeConfigData()`) avant d'être écrit — noms de chaînes compris, qui
   * sont ensuite insérés dans des gabarits HTML.
   */

  /** Version du format d'export (champ `format`), pour pouvoir le faire
   *  évoluer en continuant de relire les anciens fichiers. */
  const CONFIG_FORMAT = 1;

  /** Début du hash d'un lien de configuration (`#config=<données>`). */
  const CONFIG_HASH_PREFIX = "config=";

  /** Au-delà de cette longueur, un lien risque d'être coupé par certaines
   *  messageries : le message de copie conseille alors le fichier. */
  const CONFIG_LINK_LONG = 8000;

  /**
   * La configuration complète de ce navigateur, prête à exporter.
   * @returns {{app: string, format: number, exportedAt: string, data: object}}
   */
  function buildConfigPayload() {
    return {
      app: "streamwall",
      format: CONFIG_FORMAT,
      exportedAt: new Date().toISOString(),
      data: {
        entries: state.entries.map(({ name, visible }) => ({ name, visible })),
        featured: [...state.featuredChannels],
        sizes: Object.fromEntries(manualLayouts),
        layouts: state.layouts,
        activeLayout: state.activeLayout,
        chatVisible: state.chatVisible,
        chatChannel: state.chatChannel,
        keptChats: [...state.keptChats],
        chatSync: state.chatSync,
        // Ajoutés après la première version du format : un fichier plus
        // ancien ne les a pas, ils reprennent alors leur valeur par défaut.
        removeOffline: state.removeOffline,
        autoAddChannels: [...state.autoAddChannels],
        reorderMode: state.reorderMode,
        theme: state.theme,
        lang: i18n.getLanguage(),
      },
    };
  }

  /**
   * Nettoie la configuration d'un fichier ou d'un lien, sans jamais planter.
   * Chaque champ est vérifié, et simplement ignoré s'il est inexploitable.
   * @param {unknown} payload
   * @returns {object|null} les champs retenus, ou `null` si ce n'est pas une
   *   configuration StreamWall
   */
  function sanitizeConfigData(payload) {
    if (payload === null || typeof payload !== "object" || payload.app !== "streamwall") return null;
    if (!Number.isInteger(payload.format) || payload.format < 1 || payload.format > CONFIG_FORMAT) return null;
    const data = payload.data;
    if (data === null || typeof data !== "object") return null;

    const cleanNames = (list) =>
      Array.isArray(list)
        ? [...new Set(list.map((name) => (typeof name === "string" ? sanitizeChannelName(name) : "")).filter(Boolean))]
        : [];
    const result = {};

    if (Array.isArray(data.entries)) {
      const seen = new Set();
      result.entries = [];
      data.entries.forEach((entry) => {
        const name = entry && typeof entry.name === "string" ? sanitizeChannelName(entry.name) : "";
        if (!name || seen.has(name)) return;
        seen.add(name);
        result.entries.push({ name, visible: entry.visible === true });
      });
    }
    if (Array.isArray(data.featured)) result.featured = cleanNames(data.featured).slice(0, MAX_FEATURED_CHANNELS);
    if (data.sizes && typeof data.sizes === "object" && !Array.isArray(data.sizes)) {
      result.sizes = {};
      Object.entries(data.sizes).forEach(([signature, pins]) => {
        const match = /^([0-2]):(\d+)$/.exec(signature);
        if (!match || pins === null || typeof pins !== "object") return;
        const entries = Object.entries(pins);
        const valid =
          entries.length > 0 &&
          entries.every(([slot, pin]) => /^\d+$/.test(slot) && Number(slot) < Number(match[2]) && isValidPin(pin));
        if (valid) result.sizes[signature] = copyPins(pins);
      });
    }
    if (Array.isArray(data.layouts)) result.layouts = sanitizeLayouts(data.layouts);
    if ("activeLayout" in data) result.activeLayout = sanitizeActiveLayout(data.activeLayout);
    ["chatVisible", "chatSync", "removeOffline", "reorderMode"].forEach((key) => {
      if (typeof data[key] === "boolean") result[key] = data[key];
    });
    if (typeof data.chatChannel === "string") result.chatChannel = sanitizeChannelName(data.chatChannel);
    if (Array.isArray(data.keptChats)) result.keptChats = cleanNames(data.keptChats);
    // Ajout automatique : seulement des chaînes de la liste importée (un
    // fichier sans liste, modifié à la main, est filtré au chargement suivant
    // par loadInitialState()).
    if (Array.isArray(data.autoAddChannels)) {
      const importedNames = result.entries ? new Set(result.entries.map((entry) => entry.name)) : null;
      result.autoAddChannels = cleanNames(data.autoAddChannels).filter((name) => !importedNames || importedNames.has(name));
    }
    if (data.theme === "light" || data.theme === "dark") result.theme = data.theme;
    if (i18n.SUPPORTED_LANGUAGES.includes(data.lang)) result.lang = data.lang;
    return result;
  }

  /**
   * Octets -> base64url (alphabet sans `+`, `/` ni `=`, sûr dans un hash).
   * @param {Uint8Array} bytes
   * @returns {string}
   */
  function bytesToBase64Url(bytes) {
    let binary = "";
    for (let i = 0; i < bytes.length; i += 0x8000) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    }
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  /**
   * base64url -> octets.
   * @param {string} text
   * @returns {Uint8Array}
   */
  function base64UrlToBytes(text) {
    const base64 = text.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(base64 + "===".slice((base64.length + 3) % 4));
    return Uint8Array.from(binary, (char) => char.charCodeAt(0));
  }

  /**
   * Fait passer des octets dans un flux de (dé)compression du navigateur.
   * @param {Uint8Array} bytes
   * @param {CompressionStream|DecompressionStream} stream
   * @returns {Promise<Uint8Array>}
   */
  async function pipeBytes(bytes, stream) {
    const response = new Response(new Blob([bytes]).stream().pipeThrough(stream));
    return new Uint8Array(await response.arrayBuffer());
  }

  /**
   * La configuration en texte pour un lien : JSON compressé (`deflate-raw`,
   * préfixe `z`) quand le navigateur sait compresser, sinon JSON brut
   * (préfixe `j`), en base64url dans les deux cas.
   * @param {object} payload
   * @returns {Promise<string>}
   */
  async function encodeConfigForUrl(payload) {
    const bytes = new TextEncoder().encode(JSON.stringify(payload));
    if (typeof CompressionStream === "function") {
      try {
        return `z${bytesToBase64Url(await pipeBytes(bytes, new CompressionStream("deflate-raw")))}`;
      } catch (err) {
        // Compression refusée : repli sur le JSON brut ci-dessous.
      }
    }
    return `j${bytesToBase64Url(bytes)}`;
  }

  /**
   * Inverse de `encodeConfigForUrl()`.
   * @param {string} text
   * @returns {Promise<unknown>} la configuration décodée (pas encore nettoyée)
   */
  async function decodeConfigFromUrl(text) {
    let bytes = base64UrlToBytes(text.slice(1));
    if (text[0] === "z") {
      if (typeof DecompressionStream !== "function") throw new Error("decompression unavailable");
      bytes = await pipeBytes(bytes, new DecompressionStream("deflate-raw"));
    } else if (text[0] !== "j") {
      throw new Error("unknown config encoding");
    }
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  /**
   * Les données d'un lien de configuration dans le hash, ou `null`.
   * @returns {string|null}
   */
  function readConfigFromHash() {
    const hash = window.location.hash.replace(/^#/, "");
    return hash.startsWith(CONFIG_HASH_PREFIX) ? hash.slice(CONFIG_HASH_PREFIX.length) : null;
  }

  function showConfigFeedback(message, isError) {
    el.configFeedback.textContent = message;
    el.configFeedback.hidden = false;
    el.configFeedback.classList.toggle("modal-message--error", isError);
    el.configFeedback.classList.toggle("modal-message--success", !isError);
  }

  function hideConfigFeedback() {
    el.configFeedback.hidden = true;
    el.configFeedback.classList.remove("modal-message--error", "modal-message--success");
  }

  /**
   * Dernier lien de configuration calculé, et la configuration qu'il porte
   * (sans la date) : voir `prepareConfigLink()`.
   * @type {{key: string|null, url: string|null}}
   */
  let configLinkCache = { key: null, url: null };

  /**
   * Calcule à l'avance le lien de configuration (la compression est
   * asynchrone). Certains navigateurs n'autorisent l'écriture dans le
   * presse-papiers que PENDANT le clic : préparé à l'ouverture de la fenêtre et
   * après chaque changement fait dedans, le lien est prêt au moment du clic.
   * @returns {Promise<string>}
   */
  async function prepareConfigLink() {
    const payload = buildConfigPayload();
    const key = JSON.stringify(payload.data);
    if (configLinkCache.key === key) return configLinkCache.url;
    const url = `${window.location.origin}${window.location.pathname}#${CONFIG_HASH_PREFIX}${await encodeConfigForUrl(payload)}`;
    configLinkCache = { key, url };
    return url;
  }

  /** « Copier le lien » : lien `#config=…` vers ce site, dans le presse-papiers. */
  function copyConfigLink() {
    const copy = (url) =>
      writeToClipboard(url).then(() =>
        showConfigFeedback(t(url.length > CONFIG_LINK_LONG ? "config.link.copiedLong" : "config.link.copied"), false)
      );
    // Lien déjà prêt pour cette configuration : copié pendant le clic même.
    if (configLinkCache.key === JSON.stringify(buildConfigPayload().data)) {
      copy(configLinkCache.url);
    } else {
      prepareConfigLink()
        .then(copy)
        .catch(() => showConfigFeedback(t("config.error.unreadable"), true));
    }
  }

  /** « Télécharger » : la configuration en .json lisible. */
  function downloadConfigFile() {
    const json = JSON.stringify(buildConfigPayload(), null, 2);
    const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `streamwall-configuration-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showConfigFeedback(t("config.file.downloaded"), false);
  }

  /**
   * « Importer… » : lit le fichier choisi, puis propose de l'importer.
   * @param {Event} event
   */
  async function onConfigFileChosen(event) {
    const file = event.target.files && event.target.files[0];
    event.target.value = "";
    if (!file) return;
    try {
      openImportDialog(JSON.parse(await file.text()));
    } catch (err) {
      showConfigFeedback(t("config.error.unreadable"), true);
    }
  }

  /**
   * Configuration en attente de confirmation dans la fenêtre d'import.
   * @type {object|null}
   */
  let pendingConfig = null;

  /** Élément qui avait le focus avant la fenêtre d'import (rendu à la fermeture). */
  let importReturnFocusTo = null;

  /**
   * Ouvre la fenêtre d'import pour une configuration (fichier ou lien) : résume
   * ce qu'elle contient, et propose Remplacer / Ajouter / Annuler. Une donnée
   * qui n'est pas une configuration StreamWall est refusée avec un message.
   * @param {unknown} payload
   */
  function openImportDialog(payload) {
    const data = sanitizeConfigData(payload);
    if (!data) {
      if (!el.modalOverlay.hidden) showConfigFeedback(t("config.error.unreadable"), true);
      else showToast(t("config.error.unreadable"));
      return;
    }
    pendingConfig = data;
    const channels = (data.entries || []).length;
    const layouts = (data.layouts || []).length;
    const date = typeof payload.exportedAt === "string" ? new Date(payload.exportedAt) : null;
    const summary = [
      t("config.import.channels", { count: channels }),
      t("config.import.layouts", { count: layouts }),
    ].join(t("config.import.and"));
    el.importSummary.textContent =
      date && !Number.isNaN(date.getTime())
        ? t("config.import.summary.dated", {
            summary,
            date: date.toLocaleDateString(i18n.getLanguage(), { day: "numeric", month: "long", year: "numeric" }),
          })
        : t("config.import.summary", { summary });
    importReturnFocusTo = document.activeElement;
    el.importOverlay.hidden = false;
    el.importReplaceBtn.focus();
  }

  function closeImportDialog() {
    el.importOverlay.hidden = true;
    pendingConfig = null;
    if (importReturnFocusTo && importReturnFocusTo.isConnected) importReturnFocusTo.focus();
    importReturnFocusTo = null;
  }

  /**
   * « Remplacer ma configuration » : écrit la configuration importée à la place
   * de celle de ce navigateur (un champ absent reprend sa valeur par défaut),
   * puis recharge la page sur l'adresse nue — ni hash (les streams affichés
   * sont ceux de la configuration) ni `?lang=` (sa langue s'applique).
   */
  function replaceConfig() {
    const data = pendingConfig;
    if (!data) return;
    const json = (value) => JSON.stringify(value);
    const writes = [
      [STORAGE_KEY_ENTRIES, data.entries, json],
      [STORAGE_KEY_FEATURED, data.featured, json],
      [STORAGE_KEY_LAYOUTS, data.sizes, json],
      [STORAGE_KEY_SAVED_LAYOUTS, data.layouts, json],
      [STORAGE_KEY_ACTIVE_LAYOUT, data.activeLayout || undefined, json],
      [STORAGE_KEY_CHAT_VISIBLE, data.chatVisible, json],
      [STORAGE_KEY_CHAT_CHANNEL, data.chatChannel || undefined, String],
      [STORAGE_KEY_KEPT_CHATS, data.keptChats, json],
      [STORAGE_KEY_CHAT_SYNC, data.chatSync, json],
      [STORAGE_KEY_REMOVE_OFFLINE, data.removeOffline, json],
      [STORAGE_KEY_AUTO_ADD, data.autoAddChannels, json],
      [STORAGE_KEY_REORDER_MODE, data.reorderMode, json],
      [STORAGE_KEY_THEME, data.theme, String],
      [i18n.STORAGE_KEY_LANG, data.lang, String],
    ];
    try {
      writes.forEach(([key, value, serialize]) => {
        if (value === undefined) localStorage.removeItem(key);
        else localStorage.setItem(key, serialize(value));
      });
      [LEGACY_STORAGE_KEY_PRESETS, LEGACY_STORAGE_KEY_TEMPLATES, LEGACY_STORAGE_KEY_ACTIVE_TEMPLATE].forEach((key) =>
        localStorage.removeItem(key)
      );
    } catch (err) {
      closeImportDialog();
      showToast(t("config.error.storage"));
      return;
    }
    // Adresse nue, puis rechargement : un simple changement d'adresse qui ne
    // retire que le hash ne rechargerait pas la page.
    try {
      history.replaceState(null, "", window.location.pathname);
    } catch (err) {
      // Adresse non modifiable : le rechargement suffit.
    }
    window.location.reload();
  }

  /**
   * « Ajouter à la mienne » : ajoute les chaînes inconnues (décochées : le mur
   * ne change pas) et les dispositions qui manquent (`importLayout()` : une
   * disposition identique n'est pas dupliquée, un nom pris reçoit un numéro).
   * Une chaîne ajoutée garde son ajout automatique (section 10) : c'est un
   * réglage de la chaîne elle-même. Rien n'est retiré, aucun réglage général
   * ne change (pas même la case "Enlever les streams hors ligne").
   */
  function mergeConfig() {
    const data = pendingConfig;
    if (!data) return;
    const known = new Set(state.entries.map((entry) => entry.name));
    const importedAutoAdd = new Set(data.autoAddChannels || []);
    let channels = 0;
    (data.entries || []).forEach(({ name }) => {
      if (known.has(name)) return;
      known.add(name);
      state.entries.push({ name, visible: false });
      if (importedAutoAdd.has(name)) state.autoAddChannels.push(name);
      channels++;
    });
    let layouts = 0;
    (data.layouts || []).forEach((layout) => {
      if (importLayout(layout).added) layouts++;
    });
    closeImportDialog();
    applyEntriesChange();
    if (!el.modalOverlay.hidden) {
      renderModalChannelsList();
      renderLayoutsList();
    }
    // Des chaînes en ajout automatique ont pu arriver : à surveiller.
    syncLiveStatusPolling();
    const message =
      channels + layouts > 0
        ? t("config.merged", {
            summary: [
              t("config.import.channels", { count: channels }),
              t("config.import.layouts", { count: layouts }),
            ].join(t("config.import.and")),
          })
        : t("config.merged.nothing");
    if (!el.modalOverlay.hidden) showConfigFeedback(message, false);
    else showToast(message);
  }

  /**
   * Fenêtre d'import : Échap annule, et Tab reste à l'intérieur (comme pour la
   * fenêtre d'aide, `aria-modal` seul n'empêche pas tous les navigateurs de
   * tabuler dans la page cachée derrière).
   * @param {KeyboardEvent} event
   */
  function onImportKeyDown(event) {
    if (el.importOverlay.hidden) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeImportDialog();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = Array.from(el.importOverlay.querySelectorAll("button"));
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /**
   * Un lien de configuration ouvert (au chargement, ou collé dans la barre
   * d'adresse d'un onglet déjà ouvert) : propose de l'importer. Le hash a déjà
   * été remplacé par la liste des streams (`writeChannelsToHash()`), pour qu'un
   * rechargement ne repropose pas l'import.
   * @param {string} encoded données du lien (`readConfigFromHash()`)
   */
  async function handleConfigLink(encoded) {
    try {
      openImportDialog(await decodeConfigFromUrl(encoded));
    } catch (err) {
      showToast(t("config.error.unreadable"));
    }
  }

  /* ==========================================================================
   * 13. PARTAGE : COPIER UN LIEN + TOAST DE CONFIRMATION
   * ========================================================================== */

  let toastTimeoutId = null;

  /**
   * Affiche un petit message temporaire en bas à droite de l'écran (voir
   * .toast dans style.css), qui disparaît de lui-même après quelques
   * secondes. Chaque appel réinitialise le minuteur : deux confirmations
   * rapprochées ne se coupent donc pas la parole.
   * @param {string} message
   * @param {"top-left"} [position] en haut à gauche, sous l'en-tête, au lieu
   *   d'en bas à droite : pour les streams ajoutés ou retirés tout seuls
   *   (`applyLiveRules()`), qu'on remarque mieux en haut du mur.
   */
  function showToast(message, position) {
    el.toast.textContent = message;
    if (position) el.toast.dataset.position = position;
    else delete el.toast.dataset.position;
    el.toast.hidden = false;
    // Force un reflow avant d'ajouter la classe qui déclenche la
    // transition CSS : sans ça, si le toast venait tout juste d'être
    // démasqué (même tick), le navigateur peut fusionner les deux
    // changements de style et sauter l'animation d'entrée.
    void el.toast.offsetWidth;
    el.toast.classList.add("is-visible");

    clearTimeout(toastTimeoutId);
    toastTimeoutId = setTimeout(() => {
      el.toast.classList.remove("is-visible");
      // Attend la fin de la transition de sortie avant de repasser
      // `hidden`, pour ne pas la couper net.
      setTimeout(() => {
        el.toast.hidden = true;
      }, 200);
    }, 2200);
  }

  /**
   * Repli pour copier du texte dans le presse-papiers quand l'API
   * Clipboard moderne (`navigator.clipboard`) est indisponible — contexte
   * non sécurisé (http:// hors localhost) ou navigateur ancien. Utilise
   * `document.execCommand("copy")`, dépréciée mais encore largement
   * supportée en repli.
   * @param {string} text
   */
  function fallbackCopyToClipboard(text) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand("copy");
    } catch (err) {
      // Rien de plus à faire : au pire l'utilisateur copiera l'URL
      // manuellement depuis la barre d'adresse.
    }
    document.body.removeChild(textarea);
  }

  /**
   * Écrit du texte dans le presse-papiers : l'API Clipboard moderne, ou le
   * repli `execCommand("copy")` si elle est indisponible ou refuse.
   * @param {string} text
   * @returns {Promise<void>} résolue une fois la copie tentée
   */
  function writeToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(() => fallbackCopyToClipboard(text));
    }
    fallbackCopyToClipboard(text);
    return Promise.resolve();
  }

  /**
   * Copie une URL dans le presse-papiers et affiche un toast de
   * confirmation. Utilisée par le bouton de partage de chaque disposition
   * (voir `renderLayoutsList()` et `buildLayoutShareUrl()`) ; le lien de
   * configuration a son propre message, dans la fenêtre (`copyConfigLink()`).
   * Il n'y a pas de bouton "Copier le lien" global pour la composition
   * affichée à l'instant t.
   * @param {string} url
   */
  function copyShareLink(url) {
    writeToClipboard(url).then(() => showToast(t("toast.linkCopied")));
  }

  /* ==========================================================================
   * 14. FENÊTRE D'AIDE
   * ========================================================================== */

  /*
   * La fenêtre d'aide (#help-overlay dans index.html, ouverte par le bouton
   * « i » #btn-help de l'en-tête) est du HTML STATIQUE : texte et captures
   * d'écran sont écrits directement dans la page (en deux versions, une par
   * langue, dont le CSS n'affiche que celle de la langue courante), rien n'est
   * construit ici.
   * Ce code ne gère que le confort d'usage d'une boîte de dialogue :
   *  - ouverture / fermeture (bouton « × », clic à côté, touche Échap) ;
   *  - le focus clavier : il entre dans la fenêtre à l'ouverture, y reste
   *    tant qu'elle est ouverte (Tab boucle à l'intérieur) et revient au
   *    bouton d'aide à la fermeture — sans quoi on tabulerait dans la page
   *    cachée derrière ;
   *  - le sommaire : un clic sur une rubrique fait défiler le contenu jusqu'à
   *    sa section, et la rubrique de la section affichée est mise en
   *    évidence pendant le défilement.
   * Le sommaire et les renvois internes sont des boutons (`data-help-target`),
   * PAS des liens "#ancre" : le hash de l'adresse contient la liste des streams
   * (voir readChannelsFromHash(), section 4), un lien "#help-add" l'écraserait
   * et ferait changer les streams affichés.
   * La fenêtre d'aide est indépendante de la modale "Changer les streams"
   * (section 12) : les deux ont leur propre fond assombri, et comme chacune
   * recouvre toute la page, une seule peut être atteinte à la fois.
   */

  /** Élément qui avait le focus avant l'ouverture (en pratique le bouton
   *  d'aide), pour le lui rendre à la fermeture. */
  let helpReturnFocusTo = null;

  /** Vrai tant qu'une mise à jour du sommaire est déjà planifiée (voir
   *  scheduleHelpTocUpdate()). */
  let helpTocUpdateScheduled = false;

  /** Distance (en pixels) sous le haut de la zone de lecture à partir de
   *  laquelle une section est considérée comme "la section courante" : une
   *  marge, pour que la rubrique change un peu AVANT que le titre de la
   *  suivante n'atteigne le bord. */
  const HELP_TOC_OFFSET = 40;

  /**
   * @returns {boolean} vrai si la fenêtre d'aide est affichée
   */
  function isHelpOpen() {
    return !el.helpOverlay.hidden;
  }

  /**
   * Ouvre la fenêtre d'aide, au début de son contenu, et y place le focus.
   */
  function openHelp() {
    if (isHelpOpen()) return;

    helpReturnFocusTo = document.activeElement;
    el.helpOverlay.hidden = false;
    // Toujours repartir du début, même si la fenêtre avait été fermée plus
    // bas (`behavior: "instant"` : sans l'animation douce du sommaire).
    el.helpBody.scrollTo({ top: 0, behavior: "instant" });
    updateHelpToc();
    // Le focus va sur la boîte elle-même (tabindex="-1") : un lecteur
    // d'écran annonce alors son titre, et le premier Tab tombe sur le
    // bouton de langue, ce qui est bien l'ordre de lecture.
    el.helpDialog.focus();
  }

  /**
   * Ferme la fenêtre d'aide et rend le focus à l'élément qui l'avait avant
   * l'ouverture (si celui-ci existe encore).
   */
  function closeHelp() {
    if (!isHelpOpen()) return;

    el.helpOverlay.hidden = true;
    if (helpReturnFocusTo && document.contains(helpReturnFocusTo)) helpReturnFocusTo.focus();
    helpReturnFocusTo = null;
  }

  /**
   * Fait défiler le contenu de l'aide jusqu'à la section `id` et lui donne le
   * focus, pour que la touche Tab continue à partir de son texte (et non
   * depuis le sommaire) et qu'un lecteur d'écran l'annonce.
   * @param {string} id identifiant d'une `.help-section`
   */
  function scrollToHelpSection(id) {
    const section = el.helpSections.find((candidate) => candidate.id === id);
    if (!section) return;

    // `scrollIntoView` respecte le `scroll-behavior` de .help-body (doux, sauf
    // si l'utilisateur a demandé moins d'animations, voir style.css).
    section.scrollIntoView({ block: "start" });
    // tabindex -1 : focalisable par programme seulement (pas dans l'ordre de
    // tabulation) ; `preventScroll` : `scrollIntoView` vient de s'en charger.
    section.setAttribute("tabindex", "-1");
    section.focus({ preventScroll: true });
  }

  /**
   * Section actuellement lue : la dernière dont le haut a atteint le haut de la
   * zone de lecture. Tout en bas du contenu, c'est la dernière section qui
   * l'emporte : les dernières sont trop courtes pour jamais atteindre le haut.
   * @returns {HTMLElement}
   */
  function getCurrentHelpSection() {
    const bodyTop = el.helpBody.getBoundingClientRect().top;
    let current = el.helpSections[0];
    el.helpSections.forEach((section) => {
      if (section.getBoundingClientRect().top - bodyTop <= HELP_TOC_OFFSET) current = section;
    });
    const atBottom = el.helpBody.scrollTop + el.helpBody.clientHeight >= el.helpBody.scrollHeight - 2;
    return atBottom ? el.helpSections[el.helpSections.length - 1] : current;
  }

  /** Met en évidence dans le sommaire la rubrique de la section actuellement lue. */
  function updateHelpToc() {
    if (el.helpSections.length === 0) return;

    const current = getCurrentHelpSection();
    el.helpTocLinks.forEach((link) => {
      if (link.dataset.helpTarget === current.id) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  /**
   * Planifie updateHelpToc() au prochain rendu au plus : l'évènement `scroll`
   * part très souvent pendant un défilement, mais le sommaire n'a besoin
   * d'être recalculé qu'une fois par image affichée.
   */
  function scheduleHelpTocUpdate() {
    if (helpTocUpdateScheduled) return;
    helpTocUpdateScheduled = true;
    requestAnimationFrame(() => {
      helpTocUpdateScheduled = false;
      updateHelpToc();
    });
  }

  /**
   * Clavier, tant que la fenêtre d'aide est ouverte :
   *  - Échap la ferme ;
   *  - Tab / Maj+Tab bouclent entre ses éléments focalisables (piège à focus),
   *    car `aria-modal` seul n'empêche pas tous les navigateurs de tabuler
   *    dans la page située derrière.
   * Écouteur posé sur `document` (voir bindGlobalEvents()) : il fonctionne
   * quel que soit l'élément qui a le focus, y compris juste après un clic sur
   * un texte de la fenêtre.
   * @param {KeyboardEvent} event
   */
  function onHelpKeyDown(event) {
    if (!isHelpOpen()) return;

    if (event.key === "Escape") {
      event.preventDefault();
      closeHelp();
      return;
    }
    if (event.key !== "Tab") return;

    const focusable = Array.from(
      el.helpDialog.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
    ).filter((node) => !node.disabled && node.offsetParent !== null);
    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    // La boîte elle-même a le focus juste après l'ouverture (ni premier ni
    // dernier élément) : Maj+Tab y va vers le DERNIER élément.
    if (event.shiftKey && (active === first || active === el.helpDialog)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ==========================================================================
   * 15. LANGUE (FRANÇAIS / ANGLAIS)
   * ========================================================================== */

  /*
   * Les textes de l'interface vivent dans i18n.js (dictionnaires fr/en et
   * moteur de traduction, exposé par `window.StreamWallI18n`). Les textes
   * STATIQUES (index.html) y sont appliqués par le moteur lui-même via les
   * attributs `data-i18n` ; ici, app.js s'occupe de ce qu'il construit
   * lui-même :
   *  - chaque texte qu'il fabrique passe par `t("clé", { paramètres })` ;
   *  - au CHANGEMENT de langue, il refait les textes déjà affichés qui ne
   *    sont pas statiques (`onLanguageChange()`) : libellés des cartes de
   *    streams, listes de la fenêtre "Changer les streams", titre du chat.
   * Le bouton de langue (#help-lang, en haut de l'aide) montre l'AUTRE langue :
   * « EN » quand le site est en français, « FR » quand il est en anglais.
   */

  /**
   * Met à jour l'attribut `lang` du bouton de langue : son texte ("EN"/"FR")
   * est dans l'AUTRE langue que celle de la page, et sans cet attribut un
   * lecteur d'écran le prononcerait avec l'accent de la langue de la page.
   */
  function updateLanguageButton() {
    el.helpLang.lang = i18n.getAlternateLanguage();
  }

  /**
   * Refait les textes que app.js a construits (les textes statiques, eux, ont
   * déjà été traduits par i18n.js quand cette fonction est appelée). Rappelée
   * par i18n.js après chaque changement de langue.
   */
  function onLanguageChange() {
    updateLanguageButton();
    updateChatSyncButton();

    el.playersGrid.querySelectorAll(".player-card[data-channel]").forEach((card) => {
      localizePlayerCard(card, card.dataset.channel);
    });

    // Les iframes de chat ne sont PAS recréées (ce qui romprait leur
    // session, voir renderChatOnly()) : on ne change que leur titre
    // accessible, y compris celui des chats gardés chargés en arrière-plan.
    el.chatEmbedContainer.querySelectorAll("iframe").forEach((iframe) => {
      iframe.title = t("chat.iframeTitle", { channel: iframe.dataset.channel });
    });

    // Les listes de la fenêtre "Changer les streams" sont reconstruites dans la
    // langue courante ; un message d'erreur ou de confirmation encore affiché
    // (dans l'ancienne langue) est effacé plutôt que traduit.
    renderModalChannelsList();
    hideModalAddError();
    hideConfigFeedback();
    // Dispositions : la galerie des dispositions conseillées (noms traduits)
    // et la liste ; le nom tapé est gardé.
    if (el.layoutsGallery.childElementCount > 0) renderLayoutsGallery();
    hideLayoutsFeedback();
    if (!el.modalOverlay.hidden) renderLayoutsList();
  }

  /**
   * Bouton de langue : bascule vers l'autre langue (voir i18n.js, qui met
   * aussi à jour l'adresse `?lang=`, la mémoire et les textes statiques).
   *
   * On reste au même endroit du texte de l'aide : ses deux versions n'ont pas la
   * même hauteur, donc on retrouve la même section, défilée d'autant.
   */
  function toggleLanguage() {
    const section = getCurrentHelpSection();
    const bodyTop = el.helpBody.getBoundingClientRect().top;
    const before = section.getBoundingClientRect();
    const progress = (bodyTop - before.top) / before.height;
    i18n.setLanguage(i18n.getAlternateLanguage());
    const after = section.getBoundingClientRect();
    const newBodyTop = el.helpBody.getBoundingClientRect().top;
    el.helpBody.scrollBy({ top: after.top + progress * after.height - newBodyTop, behavior: "instant" });
  }

  /* ==========================================================================
   * 16. INITIALISATION & ÉCOUTEURS D'ÉVÈNEMENTS GLOBAUX
   * ========================================================================== */

  function bindGlobalEvents() {
    // Seuls ces deux points d'entrée ouvrent la modale "Changer les
    // streams" : le bouton "+" du menu, toujours affiché (mode Réorganiser
    // ou non), et le bouton de l'état vide (aucun stream configuré).
    el.btnAdd.addEventListener("click", openModal);
    el.btnEmptyAdd.addEventListener("click", openModal);

    el.btnFinishReorder.addEventListener("click", exitReorderMode);

    el.btnToggleChat.addEventListener("click", () => {
      // Ouvert, le chat affiché est chargé ; fermé, il est détruit, sauf s'il
      // est coché "Garder chargé" (voir renderChatOnly()).
      state.chatVisible = !state.chatVisible;
      updateChatPanelVisibility();
      renderChatOnly();
      persistState();
    });

    el.helpToggleTheme.addEventListener("click", toggleTheme);
    el.btnToggleHeader.addEventListener("click", toggleHeaderAutoHide);

    // Langue (section 15) : le bouton bascule français <-> anglais ; après
    // chaque changement, i18n.js rappelle onLanguageChange(), qui refait les
    // textes construits par ce fichier (les textes statiques sont déjà faits).
    el.helpLang.addEventListener("click", toggleLanguage);
    i18n.onChange(onLanguageChange);

    // Fenêtre d'aide (section 14) : ouverture par le bouton « i », fermeture
    // par « × » ou un clic sur le fond assombri (pas sur la boîte elle-même :
    // `event.target` est alors la boîte ou l'un de ses enfants), et Échap.
    el.btnHelp.addEventListener("click", openHelp);
    el.helpClose.addEventListener("click", closeHelp);
    el.helpOverlay.addEventListener("click", (event) => {
      if (event.target === el.helpOverlay) closeHelp();
    });
    document.addEventListener("keydown", onHelpKeyDown);
    // Sommaire et renvois internes : un seul écouteur (délégation) pour tous
    // les éléments `data-help-target` de la fenêtre.
    el.helpDialog.addEventListener("click", (event) => {
      const trigger = event.target.closest("[data-help-target]");
      if (trigger) scrollToHelpSection(trigger.dataset.helpTarget);
    });
    el.helpBody.addEventListener("scroll", scheduleHelpTocUpdate, { passive: true });

    // Redimensionnement par l'angle (section 5, mode Réorganiser uniquement).
    // Les évènements du pointeur sont écoutés sur la zone entière (délégation)
    // plutôt que sur chaque poignée : il n'y a qu'un jeu d'écouteurs quel que
    // soit le nombre de tuiles, et grâce à la capture du pointeur (voir
    // onGripPointerDown()) les évènements de déplacement/relâchement d'un
    // glissement en cours y remontent même quand le curseur survole une
    // iframe Twitch. `lostpointercapture` couvre le cas où la capture est
    // retirée sans `pointerup` (tuile supprimée en cours de glissement, par
    // exemple).
    el.playersGrid.addEventListener("pointerdown", onGripPointerDown);
    el.playersGrid.addEventListener("pointermove", onGripPointerMove);
    el.playersGrid.addEventListener("pointerup", endGripDrag);
    el.playersGrid.addEventListener("pointercancel", endGripDrag);
    el.playersGrid.addEventListener("lostpointercapture", endGripDrag);
    el.playersGrid.addEventListener("keydown", onGripKeyDown);
    el.btnResetLayout.addEventListener("click", resetManualLayout);

    el.btnChatSync.addEventListener("click", () => setChatSync(!state.chatSync));

    el.chatSelect.addEventListener("change", (event) => {
      // Choisir un chat à la main arrête la synchronisation, qui ramènerait
      // sinon aussitôt celui du stream principal.
      if (state.chatSync) setChatSync(false);
      state.chatChannel = event.target.value;
      persistState();
      renderChatOnly();
    });

    // Case "Garder chargé" : s'applique à la chaîne affichée. La cocher ne
    // change rien à l'écran (le chat affiché est déjà chargé) ; c'est en
    // passant à une autre chaîne que la différence se voit, voir
    // renderChatOnly().
    el.chatKeepLoaded.addEventListener("change", (event) => {
      if (!state.chatChannel) return;
      state.keptChats = state.keptChats.filter((channel) => channel !== state.chatChannel);
      if (event.target.checked) state.keptChats.push(state.chatChannel);
      persistState();
      renderChatOnly();
    });

    el.modalAddBtn.addEventListener("click", handleModalAddChannel);
    el.modalAddInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        handleModalAddChannel();
      }
    });
    // Efface le message d'erreur dès que l'utilisateur corrige sa saisie,
    // plutôt que d'attendre une nouvelle tentative d'ajout.
    el.modalAddInput.addEventListener("input", hideModalAddError);

    // Case "Enlever les streams hors ligne", sous la liste des chaînes : le mur
    // suit les lives (section 10). Le bouton "Ajout automatique" de chaque
    // chaîne est branché par renderModalChannelsList().
    el.modalRemoveOffline.addEventListener("change", (event) => setRemoveOffline(event.target.checked));

    // Dispositions (section 11), dans la même fenêtre : le titre déplie la
    // rubrique ; on y enregistre le mur (bouton, ou Entrée dans le champ du
    // nom), on met à jour ou rétablit la disposition affichée, et on passe en
    // mode Réorganiser.
    el.layoutsToggle.addEventListener("click", toggleLayoutsSection);
    el.layoutSaveBtn.addEventListener("click", saveLayoutFromWall);
    el.layoutNameInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        saveLayoutFromWall();
      }
    });
    el.layoutNameInput.addEventListener("input", hideLayoutsFeedback);
    el.layoutsUpdateBtn.addEventListener("click", updateActiveLayoutFromWall);
    el.layoutsRestoreBtn.addEventListener("click", restoreActiveLayout);
    el.layoutsReorderBtn.addEventListener("click", enterReorderModeFromLayouts);

    // Transfert de la configuration (section 12) : lien, fichier, import, et
    // la fenêtre de confirmation d'import.
    el.configCopyLinkBtn.addEventListener("click", copyConfigLink);
    el.configDownloadBtn.addEventListener("click", downloadConfigFile);
    el.configImportBtn.addEventListener("click", () => el.configImportInput.click());
    el.configImportInput.addEventListener("change", onConfigFileChosen);
    el.importReplaceBtn.addEventListener("click", replaceConfig);
    el.importMergeBtn.addEventListener("click", mergeConfig);
    el.importCancelBtn.addEventListener("click", closeImportDialog);
    el.importOverlay.addEventListener("click", (event) => {
      if (event.target === el.importOverlay) closeImportDialog();
    });
    document.addEventListener("keydown", onImportKeyDown);

    el.modalConfirm.addEventListener("click", closeModal);
    document.addEventListener("keydown", onModalKeyDown);

    el.modalOverlay.addEventListener("click", (event) => {
      if (event.target === el.modalOverlay) closeModal();
    });

    window.addEventListener("hashchange", () => {
      // Lien de configuration collé dans la barre d'adresse : on propose de
      // l'importer, et l'adresse reprend la liste des streams.
      const config = readConfigFromHash();
      if (config) {
        writeChannelsToHash();
        handleConfigLink(config);
        return;
      }
      const channelsFromHash = readChannelsFromHash();
      if (channelsFromHash.join("/") !== getVisibleChannels().join("/")) {
        channelsFromHash.forEach((name) => addChannelEntry(name));
        state.entries.forEach((entry) => {
          if (entry.visible && !channelsFromHash.includes(entry.name)) {
            entry.visible = false;
          }
        });
        applyEntriesChange();
      }
    });

    // Recalcule la disposition de la grille à chaque changement de taille
    // de son conteneur : redimensionnement de la fenêtre, rotation d'écran,
    // passage en layout mobile (media query), etc. Un ResizeObserver est
    // préféré à un simple écouteur "resize" sur `window` car il détecte
    // aussi les changements de taille dus à des causes internes à la page
    // (ex. le panneau de chat qui apparaît/disparaît change la largeur
    // disponible pour la grille sans que la fenêtre elle-même ne change).
    const resizeObserver = new ResizeObserver(() => {
      scheduleGridLayout();
    });
    resizeObserver.observe(el.playersGrid);
  }

  function init() {
    // Lien de configuration (`#config=…`, section 12) : lu AVANT
    // loadInitialState(), qui remplace le hash par la liste des streams. Son
    // import est proposé une fois la page affichée.
    const configFromLink = readConfigFromHash();
    loadInitialState();
    // Avant le premier rendu (updateReorderModeUI() plus bas appelle
    // applyGridLayout()) : les tailles ajustées à la main lors d'une visite
    // précédente doivent déjà être connues à ce moment-là.
    loadManualLayouts();
    // Une disposition reçue par un lien de partage s'applique avant le premier
    // rendu ; elle a pu changer les streams affichés, d'où la mise à jour du
    // hash.
    importSharedLayoutFromUrl();
    // Le lien a pu masquer des chaînes : elles perdent leur étoile.
    state.featuredChannels = getActiveFeaturedChannels();
    writeChannelsToHash();
    bindGlobalEvents();
    // Le texte statique a déjà été traduit par i18n.js ; reste l'attribut
    // `lang` du bouton de langue (voir updateLanguageButton()).
    updateLanguageButton();
    applyTheme();
    applyHeaderAutoHide();
    updateChatPanelVisibility();
    updateChatSyncButton();
    updateReorderModeUI(); // applique aussi renderPlayersGrid() + applyGridLayout()
    renderChatSelect();
    renderChatOnly();
    // Pré-remplit l'auto-complétion dès le chargement, avec les chaînes
    // restaurées depuis localStorage (voir loadInitialState()) : sans ça,
    // il faudrait attendre le premier ajout/suppression de cette session
    // pour que la liste apparaisse (applyEntriesChange() la maintient à
    // jour ENSUITE, mais ne s'exécute jamais au tout premier chargement).
    renderKnownChannelsDatalist();
    // Le mur suit les lives (section 10) : la case reflète le réglage
    // mémorisé, et s'il y a des chaînes en ajout automatique, leur première
    // vérification part dès maintenant — celles déjà en direct sont ajoutées
    // au mur.
    el.modalRemoveOffline.checked = state.removeOffline;
    syncLiveStatusPolling();
    if (configFromLink) handleConfigLink(configFromLink);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
