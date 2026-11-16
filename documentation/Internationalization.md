# Site languages

The site statically generates English, Spanish (`es`), German (`de`), and French (`fr`) versions of Home, About, Services, and Imprint only. English URLs remain unchanged; translated URLs use `/es/`, `/de/`, and `/fr/` prefixes. No SSR, automatic browser-language redirects, translation fetches, or language-preference storage are required.

## Implementation

- `src/i18n/routes.ts`: supported locales, four page keys, equivalent URLs, and SEO alternate links.
- `src/i18n/common.ts`: global navigation, homepage metadata, cookie consent, and video controls.
- `src/i18n/home.ts` and `home-*.json`: homepage copy, including all three slides and ten case studies.
- `src/i18n/about.ts` and `about-*.json`: About copy and a restricted inline-text renderer.
- `src/i18n/services.ts` and `services.json`: Services copy and a restricted inline-text renderer.
- `src/i18n/imprint.ts`: legal copy and shared company/contact details.
- `src/i18n/map.ts`: embedded map UI labels; office data remains in `public/map/*.json`.
- `src/components/pages/`: the four shared page templates.
- `src/pages/[locale]/`: four static route generators, each restricted to the three translated locales.
- `src/components/LanguageSwitcher.astro`: a single native `<details>` dropdown in the footer menu on desktop and mobile, with ordinary links to the same page in each language. It opens upward, shows the current language, and supports keyboard navigation without JavaScript. There is no language switch in the header or mobile navigation overlay.

`Layout.astro` receives an explicit page key on these pages and emits self-canonical URLs, reciprocal language alternates, `x-default`, localized breadcrumbs, and document metadata. The sitemap uses the same route registry. Existing standalone forms retain their document languages without opting into the corporate language switch.

Links between translated pages preserve the current language. News, careers, help, brochures, privacy, documents, videos, and external portals are not translated by this change. English-only footer destinations retain their English URLs without a visible language suffix. The office anchor remains `#our-offices` in every locale.

Cookie consent is shared across all language versions using the existing storage key and retention logic. Changing language does not reset consent.

## Updating translations

Edit the tracked dictionaries in `src/i18n/`, not the page markup. Preserve all required fields and keep shared numeric/contact data consistent. About and Services permit only explicitly supported inline tokens; homepage HTML fields are trusted build-time content and must not receive user-supplied HTML.

Initial translations were supplied as editorial Markdown documents in `add/lang/`. Their explanatory headings and field labels are not website content. The `add/` directory is ignored by Git and excluded from CI triggers, so neither builds nor tests depend on those source documents. It is not necessary to retain them for deployment.

## Editorial review before publication

Supplied wording has been retained, except for completing missing closing parentheses in two ISO accessibility labels. Missing cookie copy and some accessibility/control labels received supplemental translations and should also be reviewed.

The following supplied translations need editorial approval; they were not silently corrected:

- **About, DE/ES/FR:** the German text explicitly changes EC's case-handling system to the EU Commission (`EU-Kommission`); the Spanish/French abbreviation `CE` is also ambiguous. “AA quotations” becomes references/citations rather than air-ambulance price quotations.
- **Map, FR:** `Centre d'assistance médicale / de détention` incorrectly suggests a detention facility instead of a holding company. **Resolve before publishing.**
- **Map, ES:** `Centro de acogida` for Holding and `Centro europeo local` for the Euro-Center brand need correction/approval.
- **Home, DE/ES:** case study 10 calls the EC network `EG-Netzwerks` / `red de la CE`. The German boat-evacuation case conflates aircraft and helicopter constraints; the Spanish final case changes patient gender.
- **Services, FR:** the expansion of `K&R` as `récupération de connaissances et de ressources` appears incorrect.
- **Services, DE:** the supplied repatriation text adds `aus Drittländern`, and the claims-processing text says under five days rather than within five days.
- **Shared UI:** supplied Spanish `CARERA PROFESIONAL` and French `IMPRINT` are retained.

Other awkward wording and factual inconsistencies inherited from the English source are not changed as part of localization.

## Hosting and validation

`public/staticwebapp.config.json` must not contain broad redirects for `/de*` or `/fr*`: these would intercept the new pages. Specific legacy DE/FR links redirect to translated equivalents; Spanish legacy rules precede generic English wildcards.

Run:

```sh
npm run lint
npm run check
node --check public/map/js/main.js
npm test
```

Tests cover all sixteen generated versions, language-switch targets, canonical/hreflang/JSON-LD/sitemap consistency, unmodified standalone-page languages, translated slider controls, map loading, consent behavior, and legacy redirects. Also verify long German/French copy and menu accessibility in a browser at narrow mobile widths. Test actual HTTP redirect behavior on Azure preview before production deployment; static build tests inspect configuration but do not emulate Azure.
