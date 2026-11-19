import type { Locale } from "./routes";

export interface CommonCopy {
  homeTitle: string;
  homeDescription: string;
  about: string;
  services: string;
  offices: string;
  portal: string;
  logoAlt: string;
  homeLabel: string;
  skip: string;
  toggleMenu: string;
  closeMenu: string;
  primaryLeft: string;
  primaryRight: string;
  mobileMenu: string;
  languageLabel: string;
  homeBreadcrumb: string;
  sealLabel: string;
  trademark: string;
  isoLabel: string;
  help: string;
  news: string;
  brochures: string;
  career: string;
  privacy: string;
  imprint: string;
  cookieSettings: string;
  cookieSettingsLabel: string;
  linkedinLabel: string;
  newTab: string;
  videoLabel: string;
  videoPlayPrefix: string;
  videoFallback: string;
  cookies: {
    bannerLabel: string;
    heading: string;
    description: string;
    privacyLink: string;
    afterPrivacyLink: string;
    accept: string;
    decline: string;
  };
}

export const common: Record<Locale, CommonCopy> = {
  en: {
    homeTitle: "Euro-Center - Local Assistance - Worldwide",
    homeDescription:
      "Euro-Center is a leading global provider of 24/7 medical assistance, travel assistance, and claims management services with 70,000+ medical facilities worldwide.",
    about: "ABOUT US",
    services: "OUR SERVICES",
    offices: "OUR OFFICES",
    portal: "PROVIDER PORTAL",
    logoAlt: "Euro-Center Logo",
    homeLabel: "Euro-Center Homepage",
    skip: "Skip to main content",
    toggleMenu: "Toggle Navigation Menu",
    closeMenu: "Close Navigation Menu",
    primaryLeft: "Primary Left Navigation",
    primaryRight: "Primary Right Navigation",
    mobileMenu: "Mobile Navigation Menu",
    languageLabel: "Language",
    homeBreadcrumb: "Home",
    sealLabel: "Euro-Center Seal",
    trademark:
      "The EURO-CENTER logo is a registered trademark by EURO-CENTER Holding SE.",
    isoLabel: "ISO 9001 Certificate (PDF, opens in a new tab)",
    help: "HELP CENTER",
    news: "NEWS & MEDIA",
    brochures: "BROCHURES",
    career: "CAREER",
    privacy: "PRIVACY POLICY",
    imprint: "IMPRINT",
    cookieSettings: "COOKIE SETTINGS",
    cookieSettingsLabel: "Open Cookie Settings",
    linkedinLabel: "Visit Euro-Center on LinkedIn (opens in a new tab)",
    newTab: "opens in a new tab",
    videoLabel: "Euro-Center corporate video",
    videoPlayPrefix: "Play video:",
    videoFallback: "Your browser does not support video playback.",
    cookies: {
      bannerLabel: "Cookie consent banner",
      heading: "Cookie Preferences",
      description:
        "We use cookies to analyze website traffic and improve your browsing experience. By clicking “Accept All”, you consent to our use of Google Analytics cookies (retained up to 14 months; preferences stored for 6 months). Read our",
      privacyLink: "Privacy Policy",
      afterPrivacyLink: ".",
      accept: "Accept All",
      decline: "Decline",
    },
  },
  de: {
    homeTitle: "Euro-Center – Lokale Assistenz – Weltweit",
    homeDescription:
      "Euro-Center ist ein weltweit führender Anbieter von medizinischer Notfallhilfe rund um die Uhr, Reise-Assistance und Schadenmanagement mit über 70.000 medizinischen Einrichtungen weltweit.",
    about: "ÜBER UNS",
    services: "UNSERE DIENSTLEISTUNGEN",
    offices: "UNSERE BÜROS",
    portal: "ANBIETERPORTAL",
    logoAlt: "Euro-Center-Logo",
    homeLabel: "Euro-Center-Startseite",
    skip: "Zum Hauptinhalt springen",
    toggleMenu: "Navigationsmenü umschalten",
    closeMenu: "Navigationsmenü schließen",
    primaryLeft: "Linke Hauptnavigation",
    primaryRight: "Rechte Hauptnavigation",
    mobileMenu: "Mobiles Navigationsmenü",
    languageLabel: "Sprache",
    homeBreadcrumb: "Startseite",
    sealLabel: "Euro-Center-Siegel",
    trademark:
      "Das EURO-CENTER-Logo ist eine eingetragene Marke der EURO-CENTER Holding SE.",
    isoLabel: "ISO 9001-Zertifikat (PDF, wird in einem neuen Tab geöffnet)",
    help: "HILFEZENTRUM",
    news: "NACHRICHTEN & MEDIEN",
    brochures: "BROSCHÜREN",
    career: "KARRIERE",
    privacy: "DATENSCHUTZRICHTLINIE",
    imprint: "IMPRESSUM",
    cookieSettings: "COOKIE-EINSTELLUNGEN",
    cookieSettingsLabel: "Cookie-Einstellungen öffnen",
    linkedinLabel:
      "Besuchen Sie Euro-Center auf LinkedIn (wird in einem neuen Tab geöffnet)",
    newTab: "wird in einem neuen Tab geöffnet",
    videoLabel: "Euro-Center-Unternehmensvideo",
    videoPlayPrefix: "Video abspielen:",
    videoFallback: "Ihr Browser unterstützt keine Videowiedergabe.",
    cookies: {
      bannerLabel: "Banner zur Cookie-Einwilligung",
      heading: "Cookie-Einstellungen",
      description:
        "Wir verwenden Cookies, um den Website-Traffic zu analysieren und Ihr Surferlebnis zu verbessern. Wenn Sie auf „Alle akzeptieren“ klicken, stimmen Sie der Verwendung von Google-Analytics-Cookies zu (Speicherdauer bis zu 14 Monate; Ihre Einstellungen werden 6 Monate lang gespeichert). Lesen Sie unsere",
      privacyLink: "Datenschutzrichtlinie",
      afterPrivacyLink: ".",
      accept: "Alle akzeptieren",
      decline: "Ablehnen",
    },
  },
  es: {
    homeTitle: "Euro-Center - Asistencia local - En todo el mundo",
    homeDescription:
      "Euro-Center es un proveedor líder mundial de asistencia médica las 24 horas al día, 7 días a la semana, asistencia en viajes y servicios de gestión de reclamaciones, con más de 70.000 centros médicos en todo el mundo.",
    about: "SOBRE NOSOTROS",
    services: "NUESTROS SERVICIOS",
    offices: "NUESTRAS OFICINAS",
    portal: "PORTAL DEL PROVEEDOR",
    logoAlt: "Euro-Center Logo",
    homeLabel: "Página de inicio de Euro-Center",
    skip: "Saltar al contenido principal",
    toggleMenu: "Alternar menú de navegación",
    closeMenu: "Cerrar menú de navegación",
    primaryLeft: "Navegación principal izquierda",
    primaryRight: "Navegación principal derecha",
    mobileMenu: "Menú de navegación móvil",
    languageLabel: "Idioma",
    homeBreadcrumb: "Inicio",
    sealLabel: "Sello de Euro-Center",
    trademark:
      "El logotipo de EURO-CENTER es una marca registrada de EURO-CENTER Holding SE.",
    isoLabel: "Certificado ISO 9001 (PDF, se abre en una pestaña nueva)",
    help: "CENTRO DE AYUDA",
    news: "NOTICIAS Y MEDIOS DE COMUNICACIÓN",
    brochures: "FOLLETOS",
    career: "CARRERA PROFESIONAL",
    privacy: "POLÍTICA DE PRIVACIDAD",
    imprint: "INFORMACIÓN LEGAL",
    cookieSettings: "CONFIGURACIÓN DE COOKIES",
    cookieSettingsLabel: "Abrir la configuración de cookies",
    linkedinLabel:
      "Visita Euro-Center en LinkedIn (se abre en una pestaña nueva).",
    newTab: "se abre en una pestaña nueva",
    videoLabel: "Vídeo corporativo de Euro-Center",
    videoPlayPrefix: "Reproducir vídeo:",
    videoFallback: "Tu navegador no admite la reproducción de vídeo.",
    cookies: {
      bannerLabel: "Banner de consentimiento de cookies",
      heading: "Preferencias de cookies",
      description:
        "Utilizamos cookies para analizar el tráfico del sitio web y mejorar tu experiencia de navegación. Al hacer clic en «Aceptar todas», aceptas el uso de cookies de Google Analytics (conservadas hasta 14 meses; las preferencias se guardan durante 6 meses). Lee nuestra",
      privacyLink: "Política de privacidad",
      afterPrivacyLink: ".",
      accept: "Aceptar todas",
      decline: "Rechazar",
    },
  },
  fr: {
    homeTitle: "Euro-Center - Assistance locale - Monde entier",
    homeDescription:
      "Euro-Center est un fournisseur mondial de premier plan de services d'assistance médicale 24h/24 et 7j/7, d'assistance voyage et de gestion des sinistres, avec plus de 70 000 établissements médicaux dans le monde entier.",
    about: "À PROPOS DE NOUS",
    services: "NOS SERVICES",
    offices: "NOS BUREAUX",
    portal: "PORTAIL DES FOURNISSEURS",
    logoAlt: "Logo Euro-Center",
    homeLabel: "Page d'accueil d'Euro-Center",
    skip: "Passer au contenu principal",
    toggleMenu: "Basculer le menu de navigation",
    closeMenu: "Fermer le menu de navigation",
    primaryLeft: "Navigation principale gauche",
    primaryRight: "Navigation principale droite",
    mobileMenu: "Menu de navigation mobile",
    languageLabel: "Langue",
    homeBreadcrumb: "Accueil",
    sealLabel: "Sceau Euro-Center",
    trademark:
      "Le logo EURO-CENTER est une marque déposée de EURO-CENTER Holding SE.",
    isoLabel: "Certificat ISO 9001 (PDF, s’ouvre dans un nouvel onglet)",
    help: "CENTRE D'AIDE",
    news: "ACTUALITÉS ET MÉDIAS",
    brochures: "BROCHURES",
    career: "CARRIÈRE",
    privacy: "POLITIQUE DE CONFIDENTIALITÉ",
    imprint: "MENTIONS LÉGALES",
    cookieSettings: "PARAMÈTRES DES COOKIES",
    cookieSettingsLabel: "Ouvrir les paramètres des cookies",
    linkedinLabel:
      "Rendez-vous sur la page LinkedIn d'Euro-Center (ouvre dans un nouvel onglet)",
    newTab: "ouvre dans un nouvel onglet",
    videoLabel: "Vidéo institutionnelle d'Euro-Center",
    videoPlayPrefix: "Lire la vidéo :",
    videoFallback: "Votre navigateur ne prend pas en charge la lecture vidéo.",
    cookies: {
      bannerLabel: "Bannière de consentement aux cookies",
      heading: "Préférences de cookies",
      description:
        "Nous utilisons des cookies pour analyser le trafic du site web et améliorer votre expérience de navigation. En cliquant sur « Tout accepter », vous consentez à l'utilisation de cookies Google Analytics (conservés jusqu'à 14 mois ; vos préférences sont enregistrées pendant 6 mois). Consultez notre",
      privacyLink: "Politique de confidentialité",
      afterPrivacyLink: ".",
      accept: "Tout accepter",
      decline: "Refuser",
    },
  },
};
