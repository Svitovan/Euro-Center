export const locales = ["en", "es", "de", "fr"] as const;
export type Locale = (typeof locales)[number];
export const translatedLocales = ["es", "de", "fr"] as const;
export const pageKeys = ["home", "about", "services", "imprint"] as const;
export type PageKey = (typeof pageKeys)[number];
export const languageNames: Record<Locale, string> = {
  en: "English",
  es: "Español",
  de: "Deutsch",
  fr: "Français",
};

export function localePath(locale: Locale, page: PageKey = "home"): string {
  const prefix = locale === "en" ? "" : `/${locale}`;
  return `${prefix}/${page === "home" ? "" : `${page}/`}`;
}

export function localizedRoute(
  pathname: string,
): { locale: Locale; page: PageKey } | undefined {
  const normalized = `${pathname.replace(/\/+$/, "")}/`;
  for (const locale of locales) {
    for (const page of pageKeys) {
      if (localePath(locale, page) === normalized) return { locale, page };
    }
  }
  return undefined;
}

export function languageAlternates(page: PageKey, site: URL | string) {
  return [
    ...locales.map((locale) => ({
      lang: locale,
      url: new URL(localePath(locale, page), site).href,
    })),
    { lang: "x-default", url: new URL(localePath("en", page), site).href },
  ];
}
