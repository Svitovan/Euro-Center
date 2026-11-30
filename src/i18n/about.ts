import type { Locale } from "./routes";
import en from "./about-en.json";
import de from "./about-de.json";
import es from "./about-es.json";
import fr from "./about-fr.json";

interface AboutLink {
  label: string;
  ariaLabel: string;
}

interface AboutSection {
  title: string;
  paragraphs: string[];
}

export interface AboutContent {
  title: string;
  description: string;
  hero: {
    lines: string[];
    accent: string;
    description: string;
    highlights: string[];
    button: string;
  };
  banner: { alt: string; text: string };
  mission: {
    title: string;
    lead: string;
    intro: string;
    pillars: string[];
    vision: string[];
  };
  history: AboutSection;
  why: {
    title: string;
    subtitle: string;
    alt: string;
    items: AboutSection[];
  };
  solution: { title: string; content: string; button: string };
  responsibility: { title: string; alt: string; items: AboutSection[] };
  policy: AboutLink;
  whistleblower: AboutLink;
}

export const aboutContent: Record<Locale, AboutContent> = { en, de, es, fr };

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (character) => {
    switch (character) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      default:
        return "&#39;";
    }
  });
}

// Only bold emphasis and this fixed link are supported; translation HTML is escaped.
export function renderAboutText(
  text: string,
  whistleblower: AboutLink,
): string {
  return text
    .split(/(\*\*.*?\*\*|\{\{whistleblower\}\})/g)
    .map((part) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return `<strong>${renderAboutText(part.slice(2, -2), whistleblower)}</strong>`;
      }
      if (part === "{{whistleblower}}") {
        return `<a href="https://whistleblowersoftware.com/secure/Euro-Center_Externalpartnerreporting" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(whistleblower.ariaLabel)}">${escapeHtml(whistleblower.label)}</a>`;
      }
      return escapeHtml(part);
    })
    .join("");
}
