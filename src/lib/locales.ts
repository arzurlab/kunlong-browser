/**
 * Interface translations. Keys are the English texts; anything missing is shown in English.
 * Columns: Spanish, French, German, Khmer, Chinese (Simplified), Japanese, Korean, Vietnamese, Portuguese, Russian, Indonesian.
 */
import { KM } from './localeData/km'
import { ZH } from './localeData/zh'
import { JA } from './localeData/ja'
import { KO } from './localeData/ko'
import { VI } from './localeData/vi'
import { PT } from './localeData/pt'
import { RU } from './localeData/ru'
import { ID } from './localeData/id'

export const LANGUAGES = [
  { id: 'en', name: 'English' },
  { id: 'km', name: 'ខ្មែរ' },
  { id: 'es', name: 'Español' },
  { id: 'fr', name: 'Français' },
  { id: 'de', name: 'Deutsch' },
  { id: 'zh', name: '中文 (简体)' },
  { id: 'ja', name: '日本語' },
  { id: 'ko', name: '한국어' },
  { id: 'vi', name: 'Tiếng Việt' },
  { id: 'pt', name: 'Português' },
  { id: 'ru', name: 'Русский' },
  { id: 'id', name: 'Bahasa Indonesia' }
] as const

export type LanguageId = (typeof LANGUAGES)[number]['id']

type BaseRow = readonly [es: string, fr: string, de: string]
type Row = readonly [
  es: string,
  fr: string,
  de: string,
  km: string,
  zh: string,
  ja: string,
  ko: string,
  vi: string,
  pt: string,
  ru: string,
  id: string
]

const BASE_TRANSLATIONS: Record<string, BaseRow> = {
  // Tools menu
  'New tab': ['Nueva pestaña', 'Nouvel onglet', 'Neuer Tab'],
  'New window': ['Nueva ventana', 'Nouvelle fenêtre', 'Neues Fenster'],
  'New private window': ['Nueva ventana privada', 'Nouvelle fenêtre privée', 'Neues privates Fenster'],
  Favorites: ['Favoritos', 'Favoris', 'Favoriten'],
  Bookmarks: ['Marcadores', 'Marque-pages', 'Lesezeichen'],
  History: ['Historial', 'Historique', 'Verlauf'],
  Downloads: ['Descargas', 'Téléchargements', 'Downloads'],
  'Productivity & Focus': ['Productividad y concentración', 'Productivité et concentration', 'Produktivität & Fokus'],
  'Focus Timer': ['Temporizador de concentración', 'Minuteur de concentration', 'Fokus-Timer'],
  'Meeting Mode': ['Modo reunión', 'Mode réunion', 'Besprechungsmodus'],
  'Go to Meeting': ['Ir a la reunión', 'Aller à la réunion', 'Zur Besprechung'],
  'Task Manager': ['Administrador de tareas', 'Gestionnaire de tâches', 'Task-Manager'],
  'Task manager': ['Administrador de tareas', 'Gestionnaire de tâches', 'Task-Manager'],
  'Zen Mode': ['Modo zen', 'Mode zen', 'Zen-Modus'],
  'Zen mode': ['Modo zen', 'Mode zen', 'Zen-Modus'],
  'Blur links': ['Desenfocar enlaces', 'Flouter les liens', 'Links unscharf machen'],
  'Blur browser': ['Desenfocar navegador', 'Flouter le navigateur', 'Browser unscharf machen'],
  'Switch to light mode': ['Cambiar a modo claro', 'Passer en mode clair', 'Zum hellen Modus wechseln'],
  'Switch to dark mode': ['Cambiar a modo oscuro', 'Passer en mode sombre', 'Zum dunklen Modus wechseln'],
  'Space Notes': ['Notas del espacio', "Notes de l'espace", 'Bereichsnotizen'],
  'Space notes': ['Notas del espacio', "Notes de l'espace", 'Bereichsnotizen'],
  'Watch this page for changes': ['Vigilar cambios en esta página', 'Surveiller les changements de cette page', 'Seite auf Änderungen überwachen'],
  'Snoozed tabs': ['Pestañas pospuestas', 'Onglets en veille', 'Zurückgestellte Tabs'],
  'Smart Tools': ['Herramientas inteligentes', 'Outils intelligents', 'Smarte Werkzeuge'],
  'View & Panes': ['Vista y paneles', 'Affichage et volets', 'Ansicht & Bereiche'],
  'Split View': ['Vista dividida', 'Vue partagée', 'Geteilte Ansicht'],
  'Reader Mode': ['Modo lectura', 'Mode lecture', 'Lesemodus'],
  'Reader mode': ['Modo lectura', 'Mode lecture', 'Lesemodus'],
  'Picture-in-Picture': ['Imagen en imagen', "Image dans l'image", 'Bild im Bild'],
  'Zoom in': ['Acercar', 'Zoom avant', 'Vergrößern'],
  'Zoom out': ['Alejar', 'Zoom arrière', 'Verkleinern'],
  'Actual size': ['Tamaño real', 'Taille réelle', 'Originalgröße'],
  'Full screen': ['Pantalla completa', 'Plein écran', 'Vollbild'],
  'Show / hide sidebar': ['Mostrar u ocultar la barra lateral', 'Afficher / masquer la barre latérale', 'Seitenleiste ein-/ausblenden'],
  'Developer tools': ['Herramientas para desarrolladores', 'Outils de développement', 'Entwicklerwerkzeuge'],
  'Developer Tools': ['Herramientas para desarrolladores', 'Outils de développement', 'Entwicklerwerkzeuge'],
  'Page tools': ['Herramientas de página', 'Outils de page', 'Seitenwerkzeuge'],
  'Ask this page': ['Preguntar a esta página', 'Interroger cette page', 'Diese Seite fragen'],
  'Translate page': ['Traducir página', 'Traduire la page', 'Seite übersetzen'],
  'Web capture': ['Captura web', 'Capture web', 'Webaufnahme'],
  'Boost this site': ['Personalizar este sitio', 'Personnaliser ce site', 'Diese Website anpassen'],
  'Hide an element': ['Ocultar un elemento', 'Masquer un élément', 'Element ausblenden'],
  Highlights: ['Resaltados', 'Surlignages', 'Markierungen'],
  'More tools': ['Más herramientas', "Plus d'outils", 'Weitere Werkzeuge'],
  Passwords: ['Contraseñas', 'Mots de passe', 'Passwörter'],
  Addresses: ['Direcciones', 'Adresses', 'Adressen'],
  'Find in Page': ['Buscar en la página', 'Rechercher dans la page', 'Auf Seite suchen'],
  'Find in page': ['Buscar en la página', 'Rechercher dans la page', 'Auf Seite suchen'],
  'Search Tabs': ['Buscar pestañas', 'Rechercher des onglets', 'Tabs durchsuchen'],
  'Space Templates': ['Plantillas de espacios', "Modèles d'espaces", 'Bereichsvorlagen'],
  'Privacy Report': ['Informe de privacidad', 'Rapport de confidentialité', 'Datenschutzbericht'],
  Extensions: ['Extensiones', 'Extensions', 'Erweiterungen'],
  'Pin Extensions button': ['Fijar botón de extensiones', 'Épingler le bouton Extensions', 'Erweiterungen-Schaltfläche anheften'],
  'Unpin Extensions button': ['Desfijar botón de extensiones', 'Détacher le bouton Extensions', 'Erweiterungen-Schaltfläche lösen'],
  'Manage extensions': ['Administrar extensiones', 'Gérer les extensions', 'Erweiterungen verwalten'],
  'Open extensions folder': ['Abrir carpeta de extensiones', 'Ouvrir le dossier des extensions', 'Erweiterungsordner öffnen'],
  Help: ['Ayuda', 'Aide', 'Hilfe'],
  'Keyboard shortcuts': ['Atajos de teclado', 'Raccourcis clavier', 'Tastenkürzel'],
  'Welcome tour': ['Visita guiada', 'Visite guidée', 'Einführung'],
  'Report a problem': ['Informar de un problema', 'Signaler un problème', 'Problem melden'],
  'Privacy policy': ['Política de privacidad', 'Politique de confidentialité', 'Datenschutzerklärung'],
  'Terms of use': ['Condiciones de uso', "Conditions d'utilisation", 'Nutzungsbedingungen'],
  'About Kunlong': ['Acerca de Kunlong', 'À propos de Kunlong', 'Über Kunlong'],
  Settings: ['Configuración', 'Paramètres', 'Einstellungen'],

  // Page context menu
  'Open link in new tab': ['Abrir enlace en una pestaña nueva', 'Ouvrir le lien dans un nouvel onglet', 'Link in neuem Tab öffnen'],
  'Open link in new window': ['Abrir enlace en una ventana nueva', 'Ouvrir le lien dans une nouvelle fenêtre', 'Link in neuem Fenster öffnen'],
  'Open link in private window': ['Abrir enlace en ventana privada', 'Ouvrir le lien en fenêtre privée', 'Link in privatem Fenster öffnen'],
  'Copy link address': ['Copiar dirección del enlace', "Copier l'adresse du lien", 'Linkadresse kopieren'],
  'Copy Clean Link (No Trackers)': ['Copiar enlace limpio (sin rastreadores)', 'Copier le lien sans traceurs', 'Bereinigten Link kopieren (ohne Tracker)'],
  'Save link as...': ['Guardar enlace como...', 'Enregistrer le lien sous...', 'Link speichern unter...'],
  'Create QR Code for this link': ['Crear código QR del enlace', 'Créer un QR code du lien', 'QR-Code für Link erstellen'],
  'Open image in new tab': ['Abrir imagen en una pestaña nueva', "Ouvrir l'image dans un nouvel onglet", 'Bild in neuem Tab öffnen'],
  'Save image as...': ['Guardar imagen como...', "Enregistrer l'image sous...", 'Bild speichern unter...'],
  'Copy image': ['Copiar imagen', "Copier l'image", 'Bild kopieren'],
  'Copy image address': ['Copiar dirección de la imagen', "Copier l'adresse de l'image", 'Bildadresse kopieren'],
  Copy: ['Copiar', 'Copier', 'Kopieren'],
  'Copy link text': ['Copiar texto del enlace', 'Copier le texte du lien', 'Linktext kopieren'],
  'Add to dictionary': ['Añadir al diccionario', 'Ajouter au dictionnaire', 'Zum Wörterbuch hinzufügen'],
  Play: ['Reproducir', 'Lire', 'Wiedergabe'],
  Pause: ['Pausar', 'Pause', 'Pause'],
  Mute: ['Silenciar', 'Couper le son', 'Stummschalten'],
  Unmute: ['Activar sonido', 'Rétablir le son', 'Ton einschalten'],
  Loop: ['Repetir', 'Lire en boucle', 'Wiederholen'],
  'Stop looping': ['Dejar de repetir', 'Arrêter la boucle', 'Wiederholung beenden'],
  'Show controls': ['Mostrar controles', 'Afficher les commandes', 'Steuerung anzeigen'],
  'Hide controls': ['Ocultar controles', 'Masquer les commandes', 'Steuerung ausblenden'],
  'Open video in new tab': ['Abrir vídeo en una pestaña nueva', 'Ouvrir la vidéo dans un nouvel onglet', 'Video in neuem Tab öffnen'],
  'Save video as...': ['Guardar vídeo como...', 'Enregistrer la vidéo sous...', 'Video speichern unter...'],
  'Copy video address': ['Copiar dirección del vídeo', "Copier l'adresse de la vidéo", 'Videoadresse kopieren'],
  'Send to Space Notes': ['Enviar a las notas del espacio', "Envoyer aux notes de l'espace", 'An Bereichsnotizen senden'],
  Highlight: ['Resaltar', 'Surligner', 'Markieren'],
  'Translate selection': ['Traducir selección', 'Traduire la sélection', 'Auswahl übersetzen'],
  'Print...': ['Imprimir...', 'Imprimer...', 'Drucken...'],
  'Save as PDF...': ['Guardar como PDF...', 'Enregistrer en PDF...', 'Als PDF speichern...'],
  Undo: ['Deshacer', 'Annuler', 'Rückgängig'],
  Redo: ['Rehacer', 'Rétablir', 'Wiederholen'],
  Cut: ['Cortar', 'Couper', 'Ausschneiden'],
  Paste: ['Pegar', 'Coller', 'Einfügen'],
  'Paste as plain text': ['Pegar como texto sin formato', 'Coller en texte brut', 'Als reinen Text einfügen'],
  'Select all': ['Seleccionar todo', 'Tout sélectionner', 'Alles auswählen'],
  Back: ['Atrás', 'Précédent', 'Zurück'],
  Forward: ['Adelante', 'Suivant', 'Vorwärts'],
  Refresh: ['Actualizar', 'Actualiser', 'Aktualisieren'],
  'Save as...': ['Guardar como...', 'Enregistrer sous...', 'Speichern unter...'],
  'Create QR Code for this page': ['Crear código QR de esta página', 'Créer un QR code de cette page', 'QR-Code für diese Seite erstellen'],
  'Hard Reload & Clear Cache': ['Recargar sin caché', 'Recharger sans cache', 'Neu laden ohne Cache'],
  'Copy Page URL': ['Copiar URL de la página', "Copier l'URL de la page", 'Seiten-URL kopieren'],
  'Copy Clean Page URL': ['Copiar URL limpia de la página', "Copier l'URL sans traceurs", 'Bereinigte Seiten-URL kopieren'],
  'Open in External Browser': ['Abrir en otro navegador', 'Ouvrir dans un autre navigateur', 'In anderem Browser öffnen'],
  'Bookmark this page': ['Añadir a marcadores', 'Ajouter aux marque-pages', 'Seite als Lesezeichen speichern'],
  'View page source': ['Ver código fuente', 'Afficher le code source', 'Seitenquelltext anzeigen'],
  Inspect: ['Inspeccionar', 'Inspecter', 'Untersuchen'],

  // Tab menu
  'New tab to right': ['Nueva pestaña a la derecha', 'Nouvel onglet à droite', 'Neuer Tab rechts'],
  Reload: ['Recargar', 'Recharger', 'Neu laden'],
  'Open in Split View': ['Abrir en vista dividida', 'Ouvrir en vue partagée', 'In geteilter Ansicht öffnen'],
  'Add to group': ['Añadir a un grupo', 'Ajouter à un groupe', 'Zur Gruppe hinzufügen'],
  'New group': ['Nuevo grupo', 'Nouveau groupe', 'Neue Gruppe'],
  'Remove from group': ['Quitar del grupo', 'Retirer du groupe', 'Aus Gruppe entfernen'],
  'Duplicate Tab': ['Duplicar pestaña', "Dupliquer l'onglet", 'Tab duplizieren'],
  'Mute Tab': ['Silenciar pestaña', "Couper le son de l'onglet", 'Tab stummschalten'],
  'Unmute Tab': ['Activar sonido de la pestaña', "Rétablir le son de l'onglet", 'Stummschaltung aufheben'],
  'Sleep Tab (Save RAM)': ['Suspender pestaña (ahorra RAM)', "Mettre l'onglet en veille (économise la RAM)", 'Tab schlafen legen (spart RAM)'],
  'Pin Tab': ['Fijar pestaña', "Épingler l'onglet", 'Tab anheften'],
  'Unpin Tab': ['Desfijar pestaña', "Détacher l'onglet", 'Tab lösen'],
  'Copy URL': ['Copiar URL', "Copier l'URL", 'URL kopieren'],
  'Copy Clean Link': ['Copiar enlace limpio', 'Copier le lien sans traceurs', 'Bereinigten Link kopieren'],
  'Close Tab': ['Cerrar pestaña', "Fermer l'onglet", 'Tab schließen'],
  'Close Other Tabs': ['Cerrar las demás pestañas', 'Fermer les autres onglets', 'Andere Tabs schließen'],
  'Close Tabs to Right': ['Cerrar pestañas a la derecha', 'Fermer les onglets à droite', 'Tabs rechts schließen'],
  'Move to new window': ['Mover a una ventana nueva', 'Déplacer dans une nouvelle fenêtre', 'In neues Fenster verschieben'],
  'Move to main window': ['Mover a la ventana principal', 'Déplacer vers la fenêtre principale', 'Ins Hauptfenster verschieben'],

  // Settings sections
  'Browser Settings': ['Configuración del navegador', 'Paramètres du navigateur', 'Browser-Einstellungen'],
  Appearance: ['Apariencia', 'Apparence', 'Darstellung'],
  Languages: ['Idiomas', 'Langues', 'Sprachen'],
  'Start & New Tab': ['Inicio y nueva pestaña', 'Démarrage et nouvel onglet', 'Start & neuer Tab'],
  'Search Engine': ['Motor de búsqueda', 'Moteur de recherche', 'Suchmaschine'],
  'Tabs & Spaces': ['Pestañas y espacios', 'Onglets et espaces', 'Tabs & Bereiche'],
  'Privacy & Shield': ['Privacidad y escudo', 'Confidentialité et protection', 'Datenschutz & Schutz'],
  'Site Settings': ['Configuración de sitios', 'Paramètres des sites', 'Website-Einstellungen'],
  Performance: ['Rendimiento', 'Performances', 'Leistung'],
  Shortcuts: ['Atajos', 'Raccourcis', 'Tastenkürzel'],
  'Data & Backup': ['Datos y copia de seguridad', 'Données et sauvegarde', 'Daten & Sicherung'],
  About: ['Acerca de', 'À propos', 'Über'],

  // Languages section
  'Interface language': ['Idioma de la interfaz', "Langue de l'interface", 'Sprache der Oberfläche'],
  'Same as system': ['El del sistema', 'Comme le système', 'Wie das System'],
  'Check spelling as you type': ['Revisar la ortografía al escribir', "Vérifier l'orthographe pendant la saisie", 'Rechtschreibung bei der Eingabe prüfen'],
  'Words are checked on this computer. The dictionary is downloaded once per language.': [
    'Las palabras se revisan en este equipo. El diccionario se descarga una vez por idioma.',
    "Les mots sont vérifiés sur cet ordinateur. Le dictionnaire est téléchargé une fois par langue.",
    'Wörter werden auf diesem Computer geprüft. Das Wörterbuch wird einmal pro Sprache geladen.'
  ],
  'Translate pages to': ['Traducir páginas al', 'Traduire les pages en', 'Seiten übersetzen in'],
  'Same as interface': ['El de la interfaz', "Comme l'interface", 'Wie die Oberfläche'],

  // Shortcuts section
  'Click a shortcut to change it.': ['Haz clic en un atajo para cambiarlo.', 'Cliquez sur un raccourci pour le modifier.', 'Klicke auf ein Kürzel, um es zu ändern.'],
  'Press the new keys…': ['Pulsa las teclas nuevas…', 'Appuyez sur les nouvelles touches…', 'Neue Tasten drücken…'],
  'Reset all': ['Restablecer todo', 'Tout réinitialiser', 'Alle zurücksetzen'],
  Reset: ['Restablecer', 'Réinitialiser', 'Zurücksetzen'],
  None: ['Ninguno', 'Aucun', 'Keines'],
  'Tabs & windows': ['Pestañas y ventanas', 'Onglets et fenêtres', 'Tabs & Fenster'],
  Navigation: ['Navegación', 'Navigation', 'Navigation'],
  'Page & media': ['Página y multimedia', 'Page et médias', 'Seite & Medien'],
  Browser: ['Navegador', 'Navigateur', 'Browser'],
  'Close tab': ['Cerrar pestaña', "Fermer l'onglet", 'Tab schließen'],
  'Reopen closed tab': ['Reabrir pestaña cerrada', "Rouvrir l'onglet fermé", 'Geschlossenen Tab wieder öffnen'],
  'Search all open tabs': ['Buscar en las pestañas abiertas', 'Rechercher dans les onglets ouverts', 'Offene Tabs durchsuchen'],
  'Next tab': ['Pestaña siguiente', 'Onglet suivant', 'Nächster Tab'],
  'Previous tab': ['Pestaña anterior', 'Onglet précédent', 'Vorheriger Tab'],
  'Go to last tab': ['Ir a la última pestaña', 'Aller au dernier onglet', 'Zum letzten Tab'],
  'Toggle split view': ['Alternar vista dividida', 'Activer la vue partagée', 'Geteilte Ansicht umschalten'],
  'Focus address bar': ['Ir a la barra de direcciones', "Aller à la barre d'adresse", 'Adressleiste fokussieren'],
  'Command bar': ['Barra de comandos', 'Barre de commandes', 'Befehlsleiste'],
  'Quick find & command palette': ['Búsqueda rápida y paleta de comandos', 'Recherche rapide et palette de commandes', 'Schnellsuche & Befehlspalette'],
  'Hard reload (bypass cache)': ['Recargar sin caché', 'Recharger sans cache', 'Neu laden ohne Cache'],
  'Reset zoom': ['Restablecer zoom', 'Réinitialiser le zoom', 'Zoom zurücksetzen'],
  'Picture-in-picture video': ['Vídeo en imagen en imagen', "Vidéo en image dans l'image", 'Video als Bild im Bild'],
  Print: ['Imprimir', 'Imprimer', 'Drucken'],
  'Save page as': ['Guardar página como', 'Enregistrer la page sous', 'Seite speichern unter'],
  'Bookmark page': ['Añadir a marcadores', 'Ajouter aux marque-pages', 'Lesezeichen setzen'],
  'Toggle sidebar': ['Alternar barra lateral', 'Afficher / masquer la barre latérale', 'Seitenleiste umschalten'],
  'Find next': ['Buscar siguiente', 'Rechercher le suivant', 'Weitersuchen'],
  'Find previous': ['Buscar anterior', 'Rechercher le précédent', 'Rückwärts suchen'],
  'Clear browsing data': ['Borrar datos de navegación', 'Effacer les données de navigation', 'Browserdaten löschen'],
  'Show / hide favorites bar': ['Mostrar u ocultar la barra de favoritos', 'Afficher / masquer la barre de favoris', 'Favoritenleiste ein-/ausblenden'],

  // Prompts and pages
  Cancel: ['Cancelar', 'Annuler', 'Abbrechen'],
  Save: ['Guardar', 'Enregistrer', 'Speichern'],
  Delete: ['Eliminar', 'Supprimer', 'Löschen'],
  Edit: ['Editar', 'Modifier', 'Bearbeiten'],
  Close: ['Cerrar', 'Fermer', 'Schließen'],
  Add: ['Añadir', 'Ajouter', 'Hinzufügen'],
  Share: ['Compartir', 'Partager', 'Teilen'],
  'Sign in': ['Iniciar sesión', 'Se connecter', 'Anmelden'],
  Username: ['Usuario', "Nom d'utilisateur", 'Benutzername'],
  Password: ['Contraseña', 'Mot de passe', 'Passwort'],
  'Choose what to share': ['Elige qué compartir', 'Choisissez quoi partager', 'Wähle aus, was geteilt wird'],
  Screens: ['Pantallas', 'Écrans', 'Bildschirme'],
  Windows: ['Ventanas', 'Fenêtres', 'Fenster'],
  'Share system audio': ['Compartir audio del sistema', "Partager l'audio du système", 'Systemaudio teilen'],
  'This tab crashed': ['Esta pestaña se ha bloqueado', "Cet onglet s'est arrêté", 'Dieser Tab ist abgestürzt'],
  'Something went wrong while showing this page. Reload it to continue.': [
    'Se produjo un error al mostrar esta página. Recárgala para continuar.',
    "Un problème est survenu lors de l'affichage de cette page. Rechargez-la pour continuer.",
    'Beim Anzeigen der Seite ist ein Fehler aufgetreten. Lade sie neu, um fortzufahren.'
  ],
  'This page used too much memory and was stopped. Reload it to continue.': [
    'Esta página usó demasiada memoria y se detuvo. Recárgala para continuar.',
    'Cette page a utilisé trop de mémoire et a été arrêtée. Rechargez-la pour continuer.',
    'Diese Seite hat zu viel Speicher verbraucht und wurde beendet. Lade sie neu, um fortzufahren.'
  ],
  'Dangerous site': ['Sitio peligroso', 'Site dangereux', 'Gefährliche Website'],
  'This site is on a list of phishing sites. It may try to steal your passwords or card details.': [
    'Este sitio está en una lista de phishing. Puede intentar robar tus contraseñas o datos de tarjetas.',
    "Ce site figure sur une liste d'hameçonnage. Il peut tenter de voler vos mots de passe ou vos données bancaires.",
    'Diese Website steht auf einer Phishing-Liste. Sie könnte Passwörter oder Kartendaten stehlen.'
  ],
  'This site is on a list of sites that spread malware. It may try to harm your computer.': [
    'Este sitio está en una lista de sitios que distribuyen malware. Puede dañar tu equipo.',
    'Ce site figure sur une liste de sites diffusant des logiciels malveillants. Il peut endommager votre ordinateur.',
    'Diese Website steht auf einer Liste von Malware-Seiten. Sie könnte deinem Computer schaden.'
  ],
  'Back to safety': ['Volver a un lugar seguro', 'Retour en lieu sûr', 'Zurück in Sicherheit'],
  'Open anyway': ['Abrir de todos modos', 'Ouvrir quand même', 'Trotzdem öffnen'],
  'Unable to reach webpage': ['No se puede acceder a la página', 'Impossible d’accéder à la page', 'Webseite nicht erreichbar'],
  Retry: ['Reintentar', 'Réessayer', 'Erneut versuchen'],
  'Go to Home': ['Ir al inicio', "Aller à l'accueil", 'Zur Startseite'],
  'Copied to clipboard': ['Copiado al portapapeles', 'Copié dans le presse-papiers', 'In die Zwischenablage kopiert'],
  Summarize: ['Resumir', 'Résumer', 'Zusammenfassen'],
  'Key points': ['Puntos clave', 'Points clés', 'Kernpunkte'],
  'Explain simply': ['Explicar de forma sencilla', 'Expliquer simplement', 'Einfach erklären'],

  // Sidebar, tabs & spaces
  'New Tab': ['Nueva pestaña', 'Nouvel onglet', 'Neuer Tab'],
  'New Group': ['Nuevo grupo', 'Nouveau groupe', 'Neue Gruppe'],
  'New tab group (drag tabs onto it)': ['Nuevo grupo de pestañas (arrastra pestañas aquí)', 'Nouveau groupe d’onglets (glissez des onglets dessus)', 'Neue Tab-Gruppe (Tabs darauf ziehen)'],
  'Drop to open in a new tab': ['Suelta para abrir en una pestaña nueva', 'Déposez pour ouvrir dans un nouvel onglet', 'Loslassen, um in neuem Tab zu öffnen'],
  'Drop to remove from group': ['Suelta para quitar del grupo', 'Déposez pour retirer du groupe', 'Loslassen, um aus Gruppe zu entfernen'],
  'Separate profile': ['Perfil independiente', 'Profil séparé', 'Eigenes Profil'],
  'Separate profile: own logins and cookies': ['Perfil independiente: sesiones y cookies propias', 'Profil séparé : connexions et cookies propres', 'Eigenes Profil: eigene Anmeldungen und Cookies'],
  tab: ['pestaña', 'onglet', 'Tab'],
  tabs: ['pestañas', 'onglets', 'Tabs'],
  'tabs open': ['pestañas abiertas', 'onglets ouverts', 'Tabs geöffnet'],
  'tab open': ['pestaña abierta', 'onglet ouvert', 'Tab geöffnet'],
  Active: ['Activo', 'Actif', 'Aktiv'],
  'Right-click to edit or delete': ['Clic derecho para editar o eliminar', 'Clic droit pour modifier ou supprimer', 'Rechtsklick zum Bearbeiten oder Löschen'],
  'Spaces Hub': ['Centro de espacios', 'Centre des espaces', 'Bereiche-Übersicht'],
  'New Space': ['Nuevo espacio', 'Nouvel espace', 'Neuer Bereich'],
  'Create New Space': ['Crear nuevo espacio', 'Créer un nouvel espace', 'Neuen Bereich erstellen'],
  'Create Space': ['Crear espacio', 'Créer l’espace', 'Bereich erstellen'],
  'Edit Space': ['Editar espacio', 'Modifier l’espace', 'Bereich bearbeiten'],
  'Delete Space': ['Eliminar espacio', 'Supprimer l’espace', 'Bereich löschen'],
  'Space Name': ['Nombre del espacio', 'Nom de l’espace', 'Bereichsname'],
  'Original': ['Original', 'Original', 'Original'],
  'Theme animations': ['Animaciones del tema', 'Animations du thème', 'Designanimationen'],
  'Start page scene animations': ['Animaciones de la escena de inicio', 'Animations de la scène de la page de démarrage', 'Animationen der Startseitenszene'],
  'Theme Color': ['Color del tema', 'Couleur du thème', 'Designfarbe'],
  Icon: ['Icono', 'Icône', 'Symbol'],
  Done: ['Listo', 'Terminé', 'Fertig'],
  General: ['General', 'Général', 'Allgemein'],
  On: ['Activado', 'Activé', 'Ein'],
  Off: ['Desactivado', 'Désactivé', 'Aus'],
  Allow: ['Permitir', 'Autoriser', 'Erlauben'],
  Block: ['Bloquear', 'Bloquer', 'Blockieren'],
  Ask: ['Preguntar', 'Demander', 'Fragen'],
  Remove: ['Quitar', 'Retirer', 'Entfernen'],
  Always: ['Siempre', 'Toujours', 'Immer'],
  Never: ['Nunca', 'Jamais', 'Nie'],

  // Settings chrome & sections
  'Customize theme, search engine, spaces dock, and security': [
    'Personaliza tema, motor de búsqueda, barra de espacios y seguridad',
    'Personnalisez le thème, le moteur de recherche, les espaces et la sécurité',
    'Design, Suchmaschine, Bereiche und Sicherheit anpassen'
  ],
  'Cookie Access': ['Acceso a cookies', 'Accès aux cookies', 'Cookie-Zugriff'],
  'Cookie access': ['Acceso a cookies', 'Accès aux cookies', 'Cookie-Zugriff'],
  'Preferences auto-save instantly': [
    'Las preferencias se guardan automáticamente al instante',
    'Les préférences sont enregistrées instantanément',
    'Einstellungen werden sofort automatisch gespeichert'
  ],

  // Settings > Appearance
  'Theme Mode': ['Modo de tema', 'Mode de thème', 'Designmodus'],
  Light: ['Claro', 'Clair', 'Hell'],
  'Clean porcelain bright': ['Porcelana limpia y luminosa', 'Clair et épuré', 'Helles Porzellan'],
  Dark: ['Oscuro', 'Sombre', 'Dunkel'],
  'Midnight dark aesthetic': ['Estética oscura nocturna', 'Esthétique sombre nocturne', 'Dunkles Mitternachtsdesign'],
  System: ['Sistema', 'Système', 'System'],
  'Follows OS': ['Sigue al sistema', 'Suit le système', 'Folgt dem System'],
  'Accent Color Presets': ['Colores de acento', 'Couleurs d’accentuation', 'Akzentfarben'],
  'Kunlong Blue': ['Azul Kunlong', 'Bleu Kunlong', 'Kunlong-Blau'],
  'Nebula Violet': ['Violeta Nébula', 'Violet Nébuleuse', 'Nebula-Violett'],
  Emerald: ['Esmeralda', 'Émeraude', 'Smaragd'],
  Amber: ['Ámbar', 'Ambre', 'Bernstein'],
  Rose: ['Rosa', 'Rose', 'Rosé'],
  Monochrome: ['Monocromo', 'Monochrome', 'Monochrom'],
  'Website Original Color Scheme': ['Esquema de color original del sitio', 'Thème de couleur natif des sites', 'Originales Farbschema der Website'],
  'Native CSS Engine': ['Motor CSS nativo', 'Moteur CSS natif', 'Native CSS-Engine'],
  'Websites render using their author’s native Light and Dark CSS stylesheets via @media (prefers-color-scheme).': [
    'Los sitios usan sus hojas de estilo CSS claras y oscuras mediante @media (prefers-color-scheme).',
    'Les sites utilisent leurs feuilles de style CSS claires et sombres via @media (prefers-color-scheme).',
    'Websites nutzen ihre nativen hellen und dunklen CSS-Stylesheets über @media (prefers-color-scheme).'
  ],
  'Match Browser Theme': ['Coincidir con el navegador', 'Suivre le thème du navigateur', 'Browser-Design übernehmen'],
  Default: ['Predeterminado', 'Par défaut', 'Standard'],
  'Websites follow Kunlong’s active theme (Light or Dark).': [
    'Los sitios siguen el tema activo de Kunlong (claro u oscuro).',
    'Les sites suivent le thème actif de Kunlong (clair ou sombre).',
    'Websites folgen dem aktiven Design von Kunlong (Hell oder Dunkel).'
  ],
  'Always Dark': ['Siempre oscuro', 'Toujours sombre', 'Immer dunkel'],
  'Requests dark mode stylesheets from all websites supporting dark themes.': [
    'Solicita estilos oscuros a los sitios compatibles.',
    'Demande les styles sombres à tous les sites compatibles.',
    'Fordert dunkle Stylesheets von allen unterstützten Websites an.'
  ],
  'Always Light': ['Siempre claro', 'Toujours clair', 'Immer hell'],
  'Requests standard light mode stylesheets from all websites.': [
    'Solicita estilos claros estándar a todos los sitios.',
    'Demande les styles clairs standard à tous les sites.',
    'Fordert helle Standard-Stylesheets von allen Websites an.'
  ],
  'Follow OS Setting': ['Seguir ajuste del sistema', 'Suivre le système', 'Systemeinstellung folgen'],
  'Websites synchronize directly with your Windows / macOS theme.': [
    'Los sitios se sincronizan directamente con el tema de Windows / macOS.',
    'Les sites se synchronisent directement avec votre thème Windows / macOS.',
    'Websites synchronisieren sich direkt mit deinem Windows-/macOS-Design.'
  ],
  'Default Page Zoom Level': ['Zoom de página predeterminado', 'Zoom de page par défaut', 'Standard-Seitenzoom'],
  'Scale web content across all tabs and spaces to your preferred reading comfort.': [
    'Ajusta el tamaño del contenido web en todas las pestañas y espacios.',
    'Ajustez la taille du contenu web dans tous les onglets et espaces.',
    'Skaliert Webinhalte in allen Tabs und Bereichen.'
  ],
  'Glassmorphism & Transparency': ['Transparencia y efecto cristal', 'Transparence et verre dépoli', 'Glasoptik & Transparenz'],
  'Render frosted glass blurs across sidebar and command bar': [
    'Aplica desenfoque de cristal en la barra lateral y de comandos',
    'Applique un flou dépoli à la barre latérale et à la barre de commandes',
    'Zeigt Milchglas-Unschärfe in Seiten- und Befehlsleiste'
  ],
  'Smooth Tab Transitions': ['Transiciones suaves de pestañas', 'Transitions fluides des onglets', 'Sanfte Tab-Übergänge'],
  'Animate tab switching and sidebar collapse transitions': [
    'Anima el cambio de pestañas y el plegado de la barra lateral',
    'Anime le changement d’onglet et la rétractation de la barre latérale',
    'Animiert Tab-Wechsel und das Einklappen der Seitenleiste'
  ],

  // Settings > Languages & Essentials
  'Menus, settings and prompts.': ['Menús, configuración y avisos.', 'Menus, paramètres et invites.', 'Menüs, Einstellungen und Hinweise.'],
  'uses Google Translate, which sees the page address.': [
    'usa Google Translate, que ve la dirección de la página.',
    'utilise Google Traduction, qui voit l’adresse de la page.',
    'nutzt Google Translate, das die Seitenadresse sieht.'
  ],
  'translates on this computer.': ['traduce en este equipo.', 'traduit sur cet ordinateur.', 'übersetzt auf diesem Computer.'],
  'Link routing': ['Enrutamiento de enlaces', 'Routage des liens', 'Link-Weiterleitung'],
  'Open certain sites in a Space': ['Abrir ciertos sitios en un espacio', 'Ouvrir certains sites dans un espace', 'Bestimmte Websites in einem Bereich öffnen'],
  'Links from other apps and new tabs on these sites open in the Space you choose, whichever Space you are in. Links opened inside a Space with its own profile stay there.': [
    'Los enlaces de otras apps y pestañas nuevas de estos sitios se abren en el espacio elegido. Los enlaces dentro de un espacio con perfil propio se quedan allí.',
    'Les liens d’autres applications et les nouveaux onglets de ces sites s’ouvrent dans l’espace choisi. Les liens dans un espace à profil séparé y restent.',
    'Links aus anderen Apps und neue Tabs dieser Websites öffnen im gewählten Bereich. Links in einem Bereich mit eigenem Profil bleiben dort.'
  ],
  'Warn about dangerous sites': ['Advertir sobre sitios peligrosos', 'Avertir des sites dangereux', 'Vor gefährlichen Websites warnen'],
  'Checks addresses against lists of phishing and malware sites on this computer. The sites you visit are never sent anywhere.': [
    'Comprueba las direcciones con listas locales de phishing y malware. Los sitios que visitas nunca se envían.',
    'Vérifie les adresses avec des listes locales de phishing et de logiciels malveillants. Vos visites ne sont jamais envoyées.',
    'Prüft Adressen lokal gegen Phishing- und Malware-Listen. Besuchte Seiten werden nie gesendet.'
  ],
  'The lists have not been downloaded yet.': ['Las listas aún no se han descargado.', 'Les listes ne sont pas encore téléchargées.', 'Die Listen wurden noch nicht heruntergeladen.'],
  'Update now': ['Actualizar ahora', 'Mettre à jour', 'Jetzt aktualisieren'],
  Updates: ['Actualizaciones', 'Mises à jour', 'Updates'],
  'Check now': ['Buscar ahora', 'Vérifier maintenant', 'Jetzt prüfen'],
  'Restart to update': ['Reiniciar para actualizar', 'Redémarrer pour mettre à jour', 'Zum Aktualisieren neu starten'],
  'Update automatically': ['Actualizar automáticamente', 'Mettre à jour automatiquement', 'Automatisch aktualisieren'],
  'Looks for a new version on GitHub every few hours and installs it when you restart.': [
    'Busca una nueva versión en GitHub cada pocas horas y la instala al reiniciar.',
    'Recherche une nouvelle version sur GitHub toutes les quelques heures et l’installe au redémarrage.',
    'Sucht alle paar Stunden auf GitHub nach einer neuen Version und installiert sie beim Neustart.'
  ],

  // Settings > Tabs & Spaces
  'Tab layout': ['Diseño de pestañas', 'Disposition des onglets', 'Tab-Layout'],
  'Horizon lines tabs up across the top. Rail stacks them down the side.': [
    'Horizon alinea las pestañas arriba. Rail las apila en el lateral.',
    'Horizon aligne les onglets en haut. Rail les empile sur le côté.',
    'Horizon ordnet Tabs oben an. Rail stapelt sie seitlich.'
  ],
  'Add new tabs to the top': ['Añadir nuevas pestañas al principio', 'Ajouter les nouveaux onglets en haut', 'Neue Tabs oben einfügen'],
  'Add new tabs to the start': ['Añadir nuevas pestañas al inicio', 'Ajouter les nouveaux onglets au début', 'Neue Tabs am Anfang einfügen'],
  'New tabs open first (after pinned tabs) instead of at the end of the tab list. Links from a page still open next to it.': [
    'Las pestañas nuevas se abren primero (tras las fijadas) en lugar de al final. Los enlaces siguen abriéndose al lado.',
    'Les nouveaux onglets s’ouvrent en premier (après ceux épinglés). Les liens d’une page s’ouvrent toujours à côté.',
    'Neue Tabs öffnen zuerst (nach angehefteten Tabs). Links öffnen weiterhin daneben.'
  ],
  'Auto floating video mini-player': ['Mini reproductor flotante automático', 'Mini-lecteur vidéo flottant automatique', 'Automatischer schwebender Video-Miniplayer'],
  'Automatically pop playing videos into a floating mini-player when switching tabs or minimizing the browser.': [
    'Mueve automáticamente los vídeos en reproducción a un mini reproductor flotante al cambiar de pestaña.',
    'Place automatiquement les vidéos en lecture dans un mini-lecteur flottant lors du changement d’onglet.',
    'Löst laufende Videos beim Tab-Wechsel oder Minimieren automatisch in einen Miniplayer aus.'
  ],
  'Show favorites bar': ['Mostrar barra de favoritos', 'Afficher la barre de favoris', 'Favoritenleiste anzeigen'],
  'Only on new tabs': ['Solo en pestañas nuevas', 'Uniquement sur les nouveaux onglets', 'Nur auf neuen Tabs'],
  'Import favorites': ['Importar favoritos', 'Importer les favoris', 'Favoriten importieren'],

  // Settings > Cookie Access
  'Choose which extensions and web apps you allow to read cookie names. Cookie values are never shared with extensions. Nothing is allowed until you approve it.': [
    'Elige qué extensiones y apps web pueden leer nombres de cookies. Los valores nunca se comparten.',
    'Choisissez quelles extensions et applications web peuvent lire les noms des cookies. Les valeurs ne sont jamais partagées.',
    'Wähle, welche Erweiterungen und Web-Apps Cookie-Namen lesen dürfen. Werte werden nie geteilt.'
  ],
  'Search extensions or sites...': ['Buscar extensiones o sitios...', 'Rechercher des extensions ou sites...', 'Erweiterungen oder Websites suchen...'],
  'Web apps & sites': ['Apps web y sitios', 'Applications web et sites', 'Web-Apps & Websites'],
  'Add site (e.g. example.com)': ['Añadir sitio (p. ej. example.com)', 'Ajouter un site (ex. example.com)', 'Website hinzufügen (z. B. example.com)'],
  'No installed extension requests cookie access.': ['Ninguna extensión instalada solicita acceso a cookies.', 'Aucune extension installée ne demande l’accès aux cookies.', 'Keine installierte Erweiterung fordert Cookie-Zugriff an.'],
  'No site-specific cookie access rules yet.': ['Aún no hay reglas específicas para sitios.', 'Aucune règle spécifique à un site pour le moment.', 'Noch keine websitespezifischen Regeln vorhanden.'],
  'Built-in': ['Integrado', 'Intégré', 'Integriert'],
  'Allowed to read cookie names (never values)': ['Puede leer nombres de cookies (nunca valores)', 'Autorisé à lire les noms des cookies (jamais les valeurs)', 'Darf Cookie-Namen lesen (nie Werte)'],
  'Blocked from reading cookies': ['Bloqueado para leer cookies', 'Lecture des cookies bloquée', 'Lesen von Cookies blockiert'],
  'Asks you before reading cookie names': ['Pregunta antes de leer nombres de cookies', 'Demande avant de lire les noms des cookies', 'Fragt vor dem Lesen von Cookie-Namen'],

  // Settings > About & Startup
  'Start, home, and new tab page': ['Inicio, página principal y nueva pestaña', 'Démarrage, accueil et nouvel onglet', 'Start, Startseite und neuer Tab'],
  'Customize what pages appear when you open Kunlong or start a new browsing session.': [
    'Personaliza qué páginas aparecen al abrir Kunlong o iniciar una sesión.',
    'Personnalisez les pages affichées à l’ouverture de Kunlong.',
    'Lege fest, welche Seiten beim Öffnen von Kunlong erscheinen.'
  ],
  'New tab opens': ['Al abrir nueva pestaña', 'Le nouvel onglet ouvre', 'Neuer Tab öffnet'],
  'Kunlong start page': ['Página de inicio de Kunlong', 'Page de démarrage Kunlong', 'Kunlong-Startseite'],
  'On startup': ['Al iniciar', 'Au démarrage', 'Beim Start'],
  'Open the new tab page': ['Abrir la página de nueva pestaña', 'Ouvrir la page nouvel onglet', 'Neue-Tab-Seite öffnen'],
  Legal: ['Legal', 'Mentions légales', 'Rechtliches'],
  'Terms of Use': ['Condiciones de uso', 'Conditions d’utilisation', 'Nutzungsbedingungen'],
  'Privacy Policy': ['Política de privacidad', 'Politique de confidentialité', 'Datenschutzerklärung'],
  'Reset Defaults': ['Restablecer valores', 'Réinitialiser par défaut', 'Auf Standard zurücksetzen']
}

export const TRANSLATIONS: Record<string, Row> = Object.fromEntries(
  Object.entries(BASE_TRANSLATIONS).map(([key, [es, fr, de]]) => [
    key,
    [
      es,
      fr,
      de,
      KM[key] ?? key,
      ZH[key] ?? key,
      JA[key] ?? key,
      KO[key] ?? key,
      VI[key] ?? key,
      PT[key] ?? key,
      RU[key] ?? key,
      ID[key] ?? key
    ] as const
  ])
)
