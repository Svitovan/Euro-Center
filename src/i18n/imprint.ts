import type { Locale } from "./routes";

export const imprintDetails = {
  company: "Euro-Center Holding SE",
  street: "Křižíkova 36a",
  postalCode: "186 00",
  companyId: "24853861",
  vatId: "CZ24853861",
  contactName: "Marija Magdicova",
  email: "m.magdicova@euro-center.com",
  phone: "+420 221 860 586",
  phoneHref: "tel:+420221860586",
} as const;

interface LegalSection {
  title: string;
  paragraphs: readonly [string, string];
}

export interface ImprintContent {
  title: string;
  description: string;
  heading: string;
  lead: string;
  operator: {
    title: string;
    city: string;
    country: string;
    registration: string;
    companyIdLabel: string;
    vatIdLabel: string;
  };
  contact: { title: string; context: string };
  legal: {
    content: LegalSection;
    links: LegalSection;
    copyright: LegalSection;
  };
}

const englishAddress = { city: "Prague 8", country: "Czech Republic" };

export const imprintContent: Record<Locale, ImprintContent> = {
  en: {
    title: "Imprint",
    description:
      "Official legal notice, operator disclosure, and copyright information for Euro-Center Holding SE, registered in Prague, Czech Republic.",
    heading: "Imprint",
    lead: "Information and legal disclosure pursuant to Czech and European regulations regarding the operation of this website.",
    operator: {
      title: "Website Operator",
      ...englishAddress,
      registration:
        "Registered in the Commercial Register maintained by the Municipal Court of Prague since 1 January 2013:",
      companyIdLabel: "Company ID:",
      vatIdLabel: "VAT ID:",
    },
    contact: { title: "Contact Person", context: "For website matters:" },
    legal: {
      content: {
        title: "Liability for Content",
        paragraphs: [
          "As a service provider, we are responsible for our own content on these pages under generally binding legislation and under Act No. 480/2004 Coll. Under Sections 3 to 6 of that Act, we are not obliged to monitor the content of transmitted or stored information, nor to actively look for circumstances indicating unlawful activity.",
          "Obligations to remove information or block access to it under general legislation remain unaffected. Liability in this respect arises only once we become aware of a specific infringement. As soon as we learn of one, we remove the content in question without delay.",
        ],
      },
      links: {
        title: "Liability for Links",
        paragraphs: [
          "Our website may contain links to external third-party sites whose content we cannot influence. We therefore cannot accept any warranty for this third-party content. The respective provider or operator of the linked pages is always responsible for their content. The linked pages were checked for possible legal infringements at the time the link was added; no unlawful content was apparent at that point.",
          "Permanent monitoring of the content of linked pages is, however, not reasonable without concrete evidence of an infringement. As soon as we learn of an infringement, we remove such links without delay.",
        ],
      },
      copyright: {
        title: "Copyright",
        paragraphs: [
          "Content and works created by the operator of these pages are subject to Czech copyright law (Act No. 121/2000 Coll.). Reproduction, adaptation, distribution and any use beyond the limits of the law require the written consent of the respective author or creator. Downloads and copies of these pages are permitted for private, non-commercial use only.",
          "Where the content on these pages was not created by the operator, the copyright of third parties is respected and such content is marked as third-party material. Should you nevertheless become aware of a copyright infringement, please let us know — we will remove the content in question without delay.",
        ],
      },
    },
  },
  de: {
    title: "Impressum",
    description:
      "Offizieller Rechtshinweis, Betreiberangaben und Urheberrechtsinformationen für Euro-Center Holding SE, eingetragen in Prag, Tschechische Republik.",
    heading: "Impressum",
    lead: "Informationen und rechtliche Offenlegung gemäß tschechischen und europäischen Vorschriften bezüglich des Betriebs dieser Website.",
    operator: {
      title: "Website-Betreiber",
      city: "Prag 8",
      country: "Tschechische Republik",
      registration:
        "Eingetragen im Handelsregister des Stadtgerichts Prag seit dem 1. Januar 2013:",
      companyIdLabel: "IdNr.:",
      vatIdLabel: "USt-IdNr.:",
    },
    contact: {
      title: "Ansprechpartner",
      context: "Für Website-Angelegenheiten:",
    },
    legal: {
      content: {
        title: "Haftung für Inhalte",
        paragraphs: [
          "Als Dienstanbieter sind wir gemäß allgemein verbindlicher Gesetze und gemäß Gesetz Nr. 480/2004 Slg. für unsere eigenen Inhalte auf diesen Seiten verantwortlich. Gemäß den Paragraphen 3 bis 6 dieses Gesetzes sind wir nicht verpflichtet, den Inhalt übermittelter oder gespeicherter Informationen zu überwachen oder aktiv nach Umständen zu suchen, die auf eine rechtswidrige Tätigkeit hindeuten.",
          "Die Verpflichtungen zur Entfernung von Informationen oder zur Sperrung des Zugangs dazu gemäß den allgemeinen Rechtsvorschriften bleiben unberührt. Eine Haftung in diesem Zusammenhang entsteht erst, wenn wir von einer konkreten Rechtsverletzung Kenntnis erlangen. Sobald wir davon Kenntnis erlangen, entfernen wir die betreffenden Inhalte unverzüglich.",
        ],
      },
      links: {
        title: "Haftung für Links",
        paragraphs: [
          "Unsere Website kann Links zu externen Websites Dritter enthalten, auf deren Inhalte wir keinen Einfluss haben. Wir können daher keine Gewährleistung für diese Inhalte Dritter übernehmen. Für den Inhalt der verlinkten Seiten ist stets der jeweilige Anbieter oder Betreiber verantwortlich. Die verlinkten Seiten wurden zum Zeitpunkt der Verlinkung auf mögliche Rechtsverletzungen überprüft; zu diesem Zeitpunkt waren keine rechtswidrigen Inhalte erkennbar.",
          "Eine permanente Überwachung der Inhalte verlinkter Seiten ist jedoch ohne konkrete Anhaltspunkte für eine Rechtsverletzung unangemessen. Sobald wir von einer Rechtsverletzung erfahren, entfernen wir die entsprechenden Links unverzüglich.",
        ],
      },
      copyright: {
        title: "Copyright",
        paragraphs: [
          "Die vom Betreiber dieser Seiten erstellten Inhalte und Werke unterliegen dem tschechischen Urheberrecht (Gesetz Nr. 121/2000 Slg.). Vervielfältigung, Bearbeitung, Verbreitung und jede Nutzung außerhalb der gesetzlichen Grenzen bedürfen der schriftlichen Zustimmung des jeweiligen Autors oder Urhebers. Das Herunterladen und Kopieren dieser Seiten ist nur für den privaten, nicht kommerziellen Gebrauch gestattet.",
          "Soweit die Inhalte auf diesen Seiten nicht vom Betreiber erstellt wurden, werden die Urheberrechte Dritter beachtet und solche Inhalte als Material Dritter gekennzeichnet. Sollten Sie dennoch eine Urheberrechtsverletzung feststellen, teilen Sie uns dies bitte mit – wir werden die betreffenden Inhalte unverzüglich entfernen.",
        ],
      },
    },
  },
  es: {
    title: "Información legal",
    description:
      "Aviso legal oficial, información sobre el operador e información sobre derechos de autor de Euro-Center Holding SE, registrada en Praga, República Checa.",
    heading: "Información legal",
    lead: "Información y divulgación legal de conformidad con las normativas checas y europeas relativas al funcionamiento de este sitio web.",
    operator: {
      title: "Operador del sitio web",
      ...englishAddress,
      registration:
        "Inscrita en el Registro Mercantil del Tribunal Municipal de Praga desde el 1 de enero de 2013:",
      companyIdLabel: "ID de la empresa:",
      vatIdLabel: "NIF:",
    },
    contact: {
      title: "Persona de contacto",
      context: "Para asuntos relacionados con el sitio web:",
    },
    legal: {
      content: {
        title: "Responsabilidad por el contenido",
        paragraphs: [
          "Como proveedor de servicios, somos responsables de nuestro propio contenido en estas páginas de acuerdo con la legislación generalmente vinculante y con la Ley No. 480/2004 Coll. Conforme a los artículos 3 a 6 de dicha Ley, no estamos obligados a supervisar el contenido de la información transmitida o almacenada, ni a buscar activamente circunstancias que indiquen una actividad ilícita.",
          "Las obligaciones de eliminar información o bloquear el acceso a la misma, de conformidad con la legislación general, no se ven afectadas. La responsabilidad en este sentido surge únicamente una vez que tenemos conocimiento de una infracción específica. En cuanto tenemos conocimiento de alguno, eliminamos el contenido en cuestión sin demora.",
        ],
      },
      links: {
        title: "Responsabilidad por los enlaces",
        paragraphs: [
          "Nuestro sitio web puede contener enlaces a sitios externos de terceros cuyo contenido no podemos controlar. Por lo tanto, no podemos aceptar ninguna garantía respecto a este contenido de terceros. El proveedor u operador correspondiente de las páginas enlazadas es siempre responsable de su contenido. Las páginas enlazadas fueron revisadas en busca de posibles infracciones legales en el momento en que se agregó el enlace; en ese momento no se detectó ningún contenido ilegal.",
          "Sin embargo, no es razonable realizar un seguimiento permanente del contenido de las páginas enlazadas sin pruebas concretas de una infracción. En cuanto tenemos conocimiento de una infracción, eliminamos dichos enlaces sin demora.",
        ],
      },
      copyright: {
        title: "Derechos de autor",
        paragraphs: [
          "El contenido y las obras creadas por el operador de estas páginas están sujetos a la legislación checa sobre derechos de autor (Ley nº 121/2000 Coll.). La reproducción, adaptación, distribución y cualquier uso que exceda los límites de la ley requieren el consentimiento por escrito del autor o creador correspondiente. Se permite la descarga y copia de estas páginas únicamente para uso privado y no comercial.",
          "Cuando el contenido de estas páginas no haya sido creado por el operador, se respetarán los derechos de autor de terceros y dicho contenido se identificará como material de terceros. Si, a pesar de ello, detecta alguna infracción de derechos de autor, le rogamos que nos lo comunique; eliminaremos el contenido en cuestión sin demora.",
        ],
      },
    },
  },
  fr: {
    title: "Mentions légales",
    description:
      "Mentions légales officielles, informations sur l'opérateur et informations sur les droits d'auteur d'Euro-Center Holding SE, société enregistrée à Prague, République tchèque.",
    heading: "Mentions légales",
    lead: "Informations et mentions légales conformément à la réglementation tchèque et européenne relative au fonctionnement de ce site web.",
    operator: {
      title: "Opérateur du site web",
      city: englishAddress.city,
      country: "République tchèque",
      registration:
        "Inscrite au registre du commerce tenu par le tribunal municipal de Prague depuis le 1er janvier 2013 :",
      companyIdLabel: "Identifiant de l'entreprise :",
      vatIdLabel: "Numéro de TVA intracommunautaire :",
    },
    contact: {
      title: "Personne de contact",
      context: "Pour les questions relatives au site web :",
    },
    legal: {
      content: {
        title: "Responsabilité relative au contenu",
        paragraphs: [
          "En tant que prestataire de services, nous sommes responsables de notre propre contenu sur ces pages en vertu de la législation généralement contraignante et en vertu de la loi n° 480/2004 Coll. En vertu des articles 3 à 6 de cette loi, nous ne sommes pas tenus de surveiller le contenu des informations transmises ou stockées, ni de rechercher activement des circonstances indiquant une activité illégale.",
          "Les obligations de supprimer des informations ou d'en bloquer l'accès en vertu de la législation générale restent inchangées. Notre responsabilité à cet égard ne naît qu'à partir du moment où nous prenons connaissance d'une infraction spécifique. Dès que nous en avons connaissance, nous supprimons sans délai le contenu en question.",
        ],
      },
      links: {
        title: "Responsabilité relative aux liens",
        paragraphs: [
          "Notre site web peut contenir des liens vers des sites tiers externes dont nous n'avons aucun contrôle sur le contenu. Nous ne pouvons donc accepter aucune garantie concernant ce contenu tiers. Le fournisseur ou l'exploitant respectif des pages liées est toujours responsable de leur contenu. Les pages liées ont été vérifiées quant à d'éventuelles infractions légales au moment de l'ajout du lien ; aucun contenu illégal n'était apparent à ce moment-là.",
          "Un contrôle permanent du contenu des pages liées n'est toutefois pas raisonnable sans preuve concrète d'une infraction. Dès que nous avons connaissance d'une infraction, nous supprimons immédiatement les liens concernés.",
        ],
      },
      copyright: {
        title: "Droits d'auteur",
        paragraphs: [
          "Le contenu et les œuvres créés par l'exploitant de ces pages sont soumis à la loi tchèque sur le droit d'auteur (loi n° 121/2000 Coll.). La reproduction, l'adaptation, la distribution et toute utilisation au-delà des limites de la loi nécessitent le consentement écrit de l'auteur ou du créateur respectif. Le téléchargement et la copie de ces pages sont autorisés uniquement pour un usage privé et non commercial.",
          "Lorsque le contenu de ces pages n'a pas été créé par l'exploitant, les droits d'auteur des tiers sont respectés et ce contenu est signalé comme tel. Si toutefois vous constatez une violation de droits d'auteur, veuillez nous en informer. Nous supprimerons le contenu en question sans délai.",
        ],
      },
    },
  },
};
