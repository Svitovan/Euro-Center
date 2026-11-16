import type { Locale } from "./routes";

interface MapLabels {
  headline: string;
  networkTab: string;
  medicalTab: string;
  mapLabel: string;
  modeSelector: string;
  zoomControls: string;
  officePrefix: string;
  clearSelection: string;
  clearSelectionLabel: string;
  defaultPrompt: string;
  totalProviders: string;
  countryProviders: string;
  providerPartners: string;
  partners: string;
  office: string;
  explore: string;
  zoomIn: string;
  zoomOut: string;
  zoomReset: string;
  deferred: string;
  loading: string;
  error: string;
  retry: string;
  afterHours: string;
  emergencyAfterHours: string;
  details: Record<string, string>;
}

// Section 7 wording is preserved verbatim, including the supplied terminology.
// Additional control/contact labels and the emergency-specific notice were not supplied.
export const mapLabels: Record<Locale, MapLabels> = {
  en: {
    headline: "Euro-Center network",
    networkTab: "Euro-Center Network",
    medicalTab: "Medical Network",
    mapLabel:
      "World map showing Euro-Center office locations and medical provider coverage",
    modeSelector: "Map Mode Selector",
    zoomControls: "Map Zoom Controls",
    officePrefix: "EURO-CENTER",
    clearSelection: "✕ Clear Selection",
    clearSelectionLabel: "Clear office selection",
    defaultPrompt: "Select an office pin to view regional branch information.",
    totalProviders: "Total provider partners",
    countryProviders: "Provider partners (per country)",
    providerPartners: "provider partners",
    partners: "partners",
    office: "Office",
    explore: "Explore the map",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    zoomReset: "Reset zoom",
    deferred: "Map will load when you reach this section.",
    loading: "Loading map…",
    error: "The map could not be loaded. Please try again.",
    retry: "Try again",
    afterHours:
      "Outside office hours calls are answered by Euro-Center's global 24/7 assistance hubs.",
    emergencyAfterHours:
      "Out of office emergency medical assistance calls are answered by Euro-Center's global 24/7 assistance hubs",
    details: {},
  },
  de: {
    headline: "Euro-Center-Netzwerk",
    networkTab: "Euro-Center-Netzwerk",
    medicalTab: "Medizinisches Netzwerk",
    mapLabel:
      "Weltkarte mit Standorten der Euro-Center-Büros und der medizinischen Versorgungsabdeckung",
    modeSelector: "Kartenauswahl",
    zoomControls: "Karten-Zoomsteuerung",
    officePrefix: "EURO-CENTER",
    clearSelection: "✕ Auswahl löschen",
    clearSelectionLabel: "Büroauswahl löschen",
    defaultPrompt:
      "Wählen Sie eine Büro-PIN aus, um Informationen zu den regionalen Niederlassungen anzuzeigen.",
    totalProviders: "Anbieter-Partner insgesamt",
    countryProviders: "Anbieter-Partner (pro Land)",
    providerPartners: "Anbieter-Partner",
    partners: "Partner",
    office: "Büro",
    explore: "Erkunden Sie die Karte",
    zoomIn: "Vergrößern",
    zoomOut: "Verkleinern",
    zoomReset: "Zoom zurücksetzen",
    deferred: "Die Karte wird geladen, sobald Sie diesen Abschnitt erreichen.",
    loading: "Karte wird geladen…",
    error:
      "Die Karte konnte nicht geladen werden. Bitte versuchen Sie es erneut.",
    retry: "Versuchen Sie es erneut",
    afterHours:
      "Außerhalb der Bürozeiten werden Anrufe von den globalen 24/7-Hilfezentren von Euro-Center entgegengenommen.",
    emergencyAfterHours:
      "Außerhalb der Bürozeiten werden medizinische Notrufe von den globalen 24/7-Hilfezentren von Euro-Center entgegengenommen.",
    details: {
      "holding / medical assistance center":
        "Holding/Medizinisches Hilfszentrum",
      "medical assistance center": "Medizinisches Hilfszentrum",
      "local euro-center": "Lokales Euro-Center",
      "general manager": "Hauptgeschäftsführer",
      "regional general manager": "Regionaler Geschäftsführer",
      "global head of local assistance":
        "Globaler Leiter der lokalen Unterstützung",
      "business director": "Kaufmännischer Leiter",
      "network and claims department": "Netzwerk- und Schadensabteilung",
      "24/7 assistance": "24/7-Hilfe",
      phone: "Telefon",
      email: "E-Mail",
      fax: "Fax",
      tollfree: "Gebührenfreie Rufnummer",
      "office hours": "Bürozeiten",
      commercial: "Vertrieb",
      operations: "Operativer Bereich",
      finance: "Finanzen",
    },
  },
  es: {
    headline: "Red Euro-Center",
    networkTab: "Red Euro-Center",
    medicalTab: "Red médica",
    mapLabel:
      "Mapa mundial que muestra la ubicación de las oficinas de Euro-Center y la cobertura de los proveedores médicos.",
    modeSelector: "Selector de modo del mapa",
    zoomControls: "Controles de zoom del mapa",
    officePrefix: "EURO-CENTER",
    clearSelection: "✕ Borrar selección",
    clearSelectionLabel: "Borrar selección de oficinas",
    defaultPrompt:
      "Seleccione el código de la oficina para ver la información de la sucursal regional.",
    totalProviders: "Socios proveedores totales",
    countryProviders: "Socios proveedores (por país)",
    providerPartners: "socios proveedores",
    partners: "socios",
    office: "Oficina",
    explore: "Explora el mapa",
    zoomIn: "Acercar la imagen",
    zoomOut: "Alejar la imagen",
    zoomReset: "Restablecer zoom",
    deferred: "El mapa se cargará cuando llegues a esta sección.",
    loading: "Cargando mapa…",
    error: "No se pudo cargar el mapa. Por favor, inténtalo de nuevo.",
    retry: "Intentar otra vez",
    afterHours:
      "Las llamadas realizadas fuera del horario de oficina son atendidas por los centros de asistencia globales de Euro-Center, que funcionan las 24 horas del día, los 7 días de la semana.",
    emergencyAfterHours:
      "Las llamadas de asistencia médica de emergencia realizadas fuera del horario de oficina son atendidas por los centros de asistencia globales de Euro-Center, que funcionan las 24 horas del día, los 7 días de la semana.",
    details: {
      "holding / medical assistance center":
        "Centro de acogida / Asistencia médica",
      "medical assistance center": "Centro de asistencia médica",
      "local euro-center": "Centro europeo local",
      "general manager": "Gerente general",
      "regional general manager": "Gerente general regional",
      "global head of local assistance": "Director global de asistencia local",
      "business director": "director de negocios",
      "network and claims department": "Departamento de redes y reclamaciones",
      "24/7 assistance": "Asistencia 24/7",
      phone: "teléfono",
      email: "correo electrónico",
      fax: "fax",
      tollfree: "teléfono gratuito",
      "office hours": "Horario de oficina",
      commercial: "Comercial",
      operations: "Operaciones",
      finance: "Finanzas",
    },
  },
  fr: {
    headline: "Réseau Euro-Center",
    networkTab: "Réseau Euro-Center",
    medicalTab: "Réseau médical",
    mapLabel:
      "Carte du monde indiquant l'emplacement des bureaux d'Euro-Center et la couverture des prestataires de soins médicaux",
    modeSelector: "Sélecteur du mode de carte",
    zoomControls: "Commandes de zoom de la carte",
    officePrefix: "EURO-CENTER",
    clearSelection: "✕ Effacer la sélection",
    clearSelectionLabel: "Sélection claire de bureaux",
    defaultPrompt:
      "Sélectionnez une épingle de bureau pour afficher les informations sur la succursale régionale.",
    totalProviders: "Partenaires fournisseurs totaux",
    countryProviders: "Partenaires fournisseurs (par pays)",
    providerPartners: "partenaires fournisseurs",
    partners: "partenaires",
    office: "Bureau",
    explore: "Explorez la carte",
    zoomIn: "Zoom avant",
    zoomOut: "Dézoomer",
    zoomReset: "Réinitialiser le zoom",
    deferred: "La carte se chargera lorsque vous atteindrez cette section.",
    loading: "Chargement de la carte…",
    error: "La carte n'a pas pu être chargée. Veuillez réessayer.",
    retry: "Essayer à nouveau",
    afterHours:
      "En dehors des heures de bureau, les appels sont pris en charge par les centres d'assistance mondiaux d'Euro-Center, disponibles 24h/24 et 7j/7.",
    emergencyAfterHours:
      "En dehors des heures de bureau, les appels d'assistance médicale d'urgence sont pris en charge par les centres d'assistance mondiaux d'Euro-Center, disponibles 24h/24 et 7j/7.",
    details: {
      "holding / medical assistance center":
        "Centre d'assistance médicale / de détention",
      "medical assistance center": "Centre d'assistance médicale",
      "local euro-center": "Euro-Center local",
      "general manager": "Directeur général",
      "regional general manager": "Directeur général régional",
      "global head of local assistance":
        "Responsable mondial de l'assistance locale",
      "business director": "Directeur commercial",
      "network and claims department": "Service Réseau et sinistres",
      "24/7 assistance": "Assistance 24h/24 et 7j/7",
      phone: "téléphone",
      email: "e-mail",
      fax: "fax",
      tollfree: "numéro gratuit",
      "office hours": "Heures de bureau",
      commercial: "Commercial",
      operations: "Opérations",
      finance: "Finances",
    },
  },
};
