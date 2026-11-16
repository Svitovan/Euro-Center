import type { Locale } from "./routes";
import copy from "./services.json";

export type ServicesText = readonly (
  | string
  | { strong: string }
  | { royal: string }
  | { blue: string }
  | { break: boolean }
)[];

type TextKey =
  | "heroBadge"
  | "heroTitle"
  | "heroDescription"
  | "emergencyHeading"
  | "emergencyIntro"
  | "emergencyOverview"
  | "emergencyOffices"
  | "emergencyLanguageSupport"
  | "languagesLabel"
  | "languages"
  | "providerHeading"
  | "providerOverview"
  | "providerFlexibility"
  | "providerQuality"
  | "providerIndependence"
  | "providerIdentification"
  | "providerResults"
  | "claimsHeading"
  | "claimsCashless"
  | "claimsAudit"
  | "claimsSpeed"
  | "containmentHeading"
  | "containmentIntro"
  | "containmentMethodsIntro"
  | "containmentResults"
  | "bpoHeading"
  | "bpoOverview"
  | "bpoCompliance"
  | "transportHeading"
  | "transportSubtitle"
  | "transportIntro"
  | "transportConclusion"
  | "securityHeading"
  | "securityIntro"
  | "securityProtection"
  | "securityOverview"
  | "securityIncludes"
  | "telemedicineHeading"
  | "telemedicineOverview"
  | "telemedicineAccess"
  | "telemedicineUpdates"
  | "telemedicineCoordination"
  | "telemedicineCompliance"
  | "vipHeading"
  | "vipIntro"
  | "vipSupport"
  | "vipConclusion"
  | "expatriateHeading"
  | "expatriateIntro"
  | "expatriateIncludes";

type ListKey =
  | "heroServices"
  | "emergencyServices"
  | "containmentMethods"
  | "bpoCapabilities"
  | "transportCapabilities"
  | "securityServices"
  | "expatriateServices";

type StringKey =
  | "title"
  | "description"
  | "videoLabel"
  | "videoPlayLabel"
  | "videoFallback"
  | "heroAlt"
  | "providerAlt"
  | "bpoAlt"
  | "transportAlt"
  | "securityAlt"
  | "telemedicineAlt"
  | "vipAlt"
  | "expatriateAlt";

export type ServicesTranslation = Record<TextKey, ServicesText> &
  Record<ListKey, readonly ServicesText[]> &
  Record<StringKey, string>;

export const services: Record<Locale, ServicesTranslation> = copy;

function escapeText(text: string): string {
  const entities: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };
  return text.replace(/[&<>"']/g, (character) => entities[character]!);
}

/** Only fixed inline markup is allowed; translation text is always escaped. */
export function renderServicesText(parts: ServicesText): string {
  return parts
    .map((part) => {
      if (typeof part === "string") return escapeText(part);
      if ("break" in part) return "<br>";
      if ("strong" in part)
        return `<strong>${escapeText(part.strong)}</strong>`;
      if ("royal" in part)
        return `<span class="text-royal">${escapeText(part.royal)}</span>`;
      return `<span class="text-blue">${escapeText(part.blue)}</span>`;
    })
    .join("");
}
