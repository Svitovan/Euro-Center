import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const locales = ["en", "es", "de", "fr"];
const pages = ["home", "about", "services", "imprint"];
const site = "https://www.euro-center.com";
const pathFor = (locale, page) =>
  `${locale === "en" ? "" : `/${locale}`}/${page === "home" ? "" : `${page}/`}`;
const readPage = (locale, page) =>
  readFileSync(
    new URL(`../dist${pathFor(locale, page)}index.html`, import.meta.url),
    "utf8",
  );
const tags = (html, name) =>
  [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, "g"))].map(([tag]) => tag);
const attribute = (tag, name) =>
  tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];
const decode = (text) =>
  text
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

for (const locale of locales) {
  for (const page of pages) {
    test(`${locale}/${page}: static HTML, equivalent language links, SEO and navigation`, () => {
      const html = readPage(locale, page);
      const head = html.match(/<head>([\s\S]*?)<\/head>/)?.[1];
      assert.ok(head);
      assert.match(html, new RegExp(`<html\\b[^>]*lang="${locale}"`));
      assert.equal(
        tags(head, "link").filter(
          (tag) => attribute(tag, "rel") === "canonical",
        ).length,
        1,
      );
      assert.ok(
        tags(head, "link").some(
          (tag) =>
            attribute(tag, "rel") === "canonical" &&
            attribute(tag, "href") === site + pathFor(locale, page),
        ),
      );
      const alternates = tags(head, "link").filter(
        (tag) => attribute(tag, "rel") === "alternate",
      );
      assert.equal(alternates.length, 5);
      for (const language of [...locales, "x-default"]) {
        const targetLocale = language === "x-default" ? "en" : language;
        assert.ok(
          alternates.some(
            (tag) =>
              attribute(tag, "hreflang") === language &&
              attribute(tag, "href") === site + pathFor(targetLocale, page),
          ),
        );
      }
      const switchers = [
        ...html.matchAll(
          /<details\b[^>]*class="[^"]*\blanguage-switcher\b[^"]*"[^>]*>([\s\S]*?)<\/details>/g,
        ),
      ];
      assert.equal(switchers.length, 1, "Exactly one dropdown must render");
      assert.equal(
        (html.match(/class="[^"]*\blanguage-switcher\b/g) || []).length,
        1,
        "No legacy language switches may remain",
      );
      const footer = html.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/)?.[1];
      assert.ok(footer);
      if (locale !== "en") {
        assert.doesNotMatch(
          footer,
          /<span\b[^>]*class="[^"]*\blink-language\b/,
          "Translated footers must not render language suffix spans",
        );
        assert.doesNotMatch(
          footer.replace(/<[^>]*>/g, ""),
          /\bEN\b/,
          "Translated footers must not display EN suffix markers",
        );
      }
      const footerLinks = footer.match(
        /<div\b[^>]*class="footer-links"[^>]*>([\s\S]*?)<\/div>/,
      )?.[1];
      assert.ok(footerLinks?.includes(switchers[0][0]));
      const linkedInIndex = footerLinks.indexOf('class="linkedin-icon"');
      const switcherIndex = footerLinks.indexOf(switchers[0][0]);
      assert.ok(
        linkedInIndex >= 0 && switcherIndex > linkedInIndex,
        "Language dropdown must follow LinkedIn",
      );
      const header = html.match(/<header\b[^>]*>([\s\S]*?)<\/header>/)?.[1];
      const mobileOverlay = html.match(
        /<div\b[^>]*id="mobile-nav-overlay"[^>]*>([\s\S]*?)<\/div>/,
      )?.[1];
      for (const navigation of [header, mobileOverlay]) {
        assert.ok(navigation);
        assert.doesNotMatch(navigation, /language-switcher|hreflang=/);
      }
      const content = switchers[0][1];
      const languageLabel = {
        en: "Language",
        es: "Idioma",
        de: "Sprache",
        fr: "Langue",
      }[locale];
      const languageName = {
        en: "English",
        es: "Español",
        de: "Deutsch",
        fr: "Français",
      }[locale];
      const summary = tags(content, "summary");
      assert.equal(summary.length, 1);
      assert.equal(
        attribute(summary[0], "aria-label"),
        `${languageLabel}: ${languageName}`,
      );
      assert.ok(
        content.includes(
          `<span lang="${locale}">${locale.toUpperCase()}</span>`,
        ),
      );
      const nav = content.match(/<nav\b[^>]*>([\s\S]*?)<\/nav>/)?.[0];
      assert.ok(nav);
      assert.equal(attribute(tags(nav, "nav")[0], "aria-label"), languageLabel);
      const links = tags(nav, "a");
      assert.equal(links.length, 4);
      assert.equal(
        links.filter((tag) => attribute(tag, "aria-current") === "true").length,
        1,
      );
      for (const language of locales) {
        const link = links.find(
          (tag) => attribute(tag, "hreflang") === language,
        );
        assert.ok(link);
        assert.equal(attribute(link, "href"), pathFor(language, page));
        assert.equal(attribute(link, "lang"), language);
        assert.equal(
          attribute(link, "aria-current"),
          language === locale ? "true" : undefined,
        );
      }
      for (const target of ["about", "services", "imprint"]) {
        assert.ok(html.includes(`href="${pathFor(locale, target)}"`));
      }
      assert.ok(html.includes(`href="${pathFor(locale, "home")}#our-offices"`));
      assert.ok(html.includes('href="/privacy/"'));
      assert.doesNotMatch(
        html,
        /href="\/(?:en\/|(?:de|es|fr)\/(?:news|career|help|privacy|brochures)\/)/,
      );
      assert.doesNotMatch(
        html,
        /Übersetzungshinweis|Note de traduction|Nota de traducción/,
      );
      assert.equal((html.match(/<h1\b/g) || []).length, 1);
      const jsonLd = JSON.parse(
        html.match(
          /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/,
        )[1],
      );
      const webPage = jsonLd["@graph"].find(
        (entry) => entry["@type"] === "WebPage",
      );
      assert.equal(webPage.url, site + pathFor(locale, page));
      assert.equal(webPage.inLanguage, locale === "en" ? "en-US" : locale);
      const breadcrumb = jsonLd["@graph"].find(
        (entry) => entry["@type"] === "BreadcrumbList",
      );
      if (page === "home") assert.equal(breadcrumb, undefined);
      else
        assert.equal(
          breadcrumb.itemListElement[0].item,
          site + pathFor(locale, "home"),
        );
      const expectedOg = { en: "en_US", es: "es_ES", de: "de_DE", fr: "fr_FR" }[
        locale
      ];
      assert.ok(
        tags(head, "meta").some(
          (tag) =>
            attribute(tag, "property") === "og:locale" &&
            attribute(tag, "content") === expectedOg,
        ),
      );
    });
  }

  test(`${locale}: homepage has all slides and translated map payload`, () => {
    const html = readPage(locale, "home");
    assert.equal(
      tags(html, "div").filter((tag) =>
        (attribute(tag, "class") || "").split(" ").includes("hero-slide"),
      ).length,
      3,
    );
    assert.equal(
      tags(html, "div").filter((tag) =>
        (attribute(tag, "class") || "").split(" ").includes("carousel-slide"),
      ).length,
      10,
    );
    const wrapper = tags(html, "div").find((tag) =>
      attribute(tag, "data-map-i18n"),
    );
    const labels = JSON.parse(decode(attribute(wrapper, "data-map-i18n")));
    assert.ok(Object.keys(labels).length >= 20);
    assert.ok(html.includes('data-map-base="/map"'));
    assert.ok(html.includes("/map/css/styles.css"));
    if (locale !== "en") {
      assert.doesNotMatch(html, />Pause slideshow<|>Cookie Preferences</);
    }
  });
}

test("nontranslated pages retain their language and do not expose a language switch", () => {
  for (const [route, lang] of [
    ["news", "en"],
    ["privacy", "en"],
    ["help", "en"],
    ["nps-100", "es"],
    ["nps-060", "cs"],
    ["new-claim-form-th", "th"],
    ["chat-158", "bg"],
  ]) {
    const html = readFileSync(
      new URL(`../dist/${route}/index.html`, import.meta.url),
      "utf8",
    );
    assert.match(html, new RegExp(`<html\\b[^>]*lang="${lang}"`));
    assert.doesNotMatch(html, /class="[^"]*language-switcher/);
    for (const locale of ["de", "es", "fr"]) {
      assert.equal(
        existsSync(
          new URL(`../dist/${locale}/${route}/index.html`, import.meta.url),
        ),
        false,
      );
    }
  }
});

test("sitemap declares only existing equivalent language versions", () => {
  const xml = readFileSync(
    new URL("../dist/sitemap-0.xml", import.meta.url),
    "utf8",
  );
  const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(
    ([, body]) => body,
  );
  for (const locale of locales) {
    for (const page of pages) {
      const entry = entries.find((body) =>
        body.includes(`<loc>${site}${pathFor(locale, page)}</loc>`),
      );
      assert.ok(entry);
      const links = tags(entry, "xhtml:link");
      assert.equal(links.length, 5);
      for (const language of locales) {
        assert.ok(
          links.some(
            (tag) =>
              attribute(tag, "hreflang") === language &&
              attribute(tag, "href") === site + pathFor(language, page),
          ),
        );
      }
    }
  }
  const news = entries.find((body) =>
    body.includes(`<loc>${site}/news/</loc>`),
  );
  assert.ok(news);
  assert.doesNotMatch(news, /xhtml:link/);
});

test("Azure redirect rules do not intercept localized routes", () => {
  const { routes } = JSON.parse(
    readFileSync(
      new URL("../public/staticwebapp.config.json", import.meta.url),
      "utf8",
    ),
  );
  for (const locale of locales) {
    for (const page of pages) {
      const path = pathFor(locale, page);
      const matching = routes.find((rule) =>
        rule.route.endsWith("*")
          ? path.startsWith(rule.route.slice(0, -1))
          : path === rule.route,
      );
      assert.equal(matching?.redirect, undefined, path);
    }
  }
});

test("translated slider retains localized pause and resume labels after interaction", () => {
  const source = readFileSync(
    new URL("../src/scripts/home-interactive.js", import.meta.url),
    "utf8",
  );
  assert.doesNotMatch(
    source,
    /\?\s*"Resume slideshow"\s*:\s*"Pause slideshow"/,
  );
  for (const locale of locales) {
    const html = readPage(locale, "home");
    const toggleTag = tags(html, "button").find(
      (tag) => attribute(tag, "id") === "hero-autoplay-toggle",
    );
    const dataset = Object.fromEntries(
      [...toggleTag.matchAll(/data-([a-z-]+)="([^"]*)"/g)].map(
        ([, name, value]) => [
          name.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase()),
          decode(value),
        ],
      ),
    );
    let onClick;
    const toggle = {
      dataset,
      setAttribute() {},
      addEventListener(event, listener) {
        if (event === "click") onClick = listener;
      },
    };
    const slide = {
      classList: { toggle() {} },
      setAttribute() {},
      toggleAttribute() {},
      querySelectorAll() {
        return [];
      },
    };
    const slider = {
      querySelectorAll(selector) {
        return selector === ".hero-slide" ? [slide] : [];
      },
      addEventListener() {},
      contains() {
        return false;
      },
    };
    const document = {
      getElementById(id) {
        return id === "hero-slider"
          ? slider
          : id === "hero-autoplay-toggle"
            ? toggle
            : null;
      },
      querySelector() {
        return null;
      },
      querySelectorAll() {
        return [];
      },
      addEventListener(event, listener) {
        if (event === "DOMContentLoaded") listener();
      },
    };
    runInNewContext(source, {
      document,
      window: {
        matchMedia() {
          return { matches: false, addEventListener() {} };
        },
      },
      clearInterval() {},
      setInterval() {
        return 1;
      },
      IntersectionObserver: class {
        observe() {}
      },
    });
    assert.equal(toggle.textContent, dataset.pauseLabel);
    onClick();
    assert.equal(toggle.textContent, dataset.resumeLabel);
    onClick();
    assert.equal(toggle.textContent, dataset.pauseLabel);
  }
});
