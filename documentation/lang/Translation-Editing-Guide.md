# Translation Editing Guide

This guide explains how to update website copy for the four supported page types: Home, About, Services, and Imprint.

## Supported languages and URLs

The site supports English (`en`), Spanish (`es`), German (`de`), and French (`fr`). English remains the default and keeps the existing URLs. Translated URLs use a language prefix:

| Page     | English      | Spanish         | German          | French          |
| -------- | ------------ | --------------- | --------------- | --------------- |
| Home     | `/`          | `/es/`          | `/de/`          | `/fr/`          |
| About    | `/about/`    | `/es/about/`    | `/de/about/`    | `/fr/about/`    |
| Services | `/services/` | `/es/services/` | `/de/services/` | `/fr/services/` |
| Imprint  | `/imprint/`  | `/es/imprint/`  | `/de/imprint/`  | `/fr/imprint/`  |

The language dropdown is in the footer and links to the same page in the selected language. Do not add translated routes for other sections as part of a copy edit.

## Source files

Edit the tracked dictionaries in `src/i18n/`. Do not edit generated files in `dist/`, page templates in `src/components/pages/`, or the editorial source files in `add/lang/` for routine translation changes.

| Content                                                | Files to edit                                                               |
| ------------------------------------------------------ | --------------------------------------------------------------------------- |
| Home page                                              | `home-en.json`, `home-es.json`, `home-de.json`, `home-fr.json`              |
| About page                                             | `about-en.json`, `about-es.json`, `about-de.json`, `about-fr.json`          |
| Services page                                          | The matching language object (`en`, `es`, `de`, or `fr`) in `services.json` |
| Imprint page                                           | The matching language object in `imprint.ts`                                |
| Shared navigation, footer, cookies, and video controls | The matching language object in `common.ts`                                 |
| Embedded homepage map interface                        | The matching language object in `map.ts`                                    |

The `.ts` files `home.ts`, `about.ts`, and `services.ts` define content types and connect each dictionary to its locale. Usually, copy edits do not require changing them. `routes.ts` controls supported languages and URL mapping; do not change it just to revise text.

Office names, addresses, and other map data come from `public/map/*.json`, not translation dictionaries. Do not duplicate or translate office contact data as part of a UI-copy change.

## Editing procedure

1. Identify the page, locale, and text key. Search within `src/i18n/` for the current phrase if you are unsure where it lives.
2. Edit the existing string value. Keep the key names, object shape, data types, and array order unchanged.
3. Check the equivalent entry in the other locales when the change affects a shared label, factual claim, number, or terminology. Keep company names, legal identifiers, contact details, URLs, and numeric facts consistent unless an approved source says otherwise.
4. Preserve required formatting tokens described below.
5. Run the checks in [Validation](#validation), then inspect the built page in a browser—especially long German or French headings at mobile widths.

If the English source copy itself changes, update the English dictionary and the matching translations. Do not silently use English as a fallback for an untranslated field; add the missing translation and keep all locale dictionaries complete.

## Formatting and placeholders

### Home (`home-*.json`)

Some homepage strings contain trusted HTML used for line breaks and emphasis, such as `<br />`, `<strong>...</strong>`, and `<span class="text-blue">...</span>`. Preserve the required tags and their classes while translating the text. Do not add scripts, arbitrary HTML, or user-supplied markup. Keep slide, service-row, and case-study arrays in the same order and length across locales.

Some text uses placeholders such as `{number}`. Keep placeholders unchanged; translate the surrounding words only.

### About (`about-*.json`)

The About renderer supports bold emphasis written as `**text**` and a fixed whistleblower-link placeholder written as `{{whistleblower}}`. Preserve these markers where the source uses them. Do not replace the placeholder with a hand-written URL or HTML link.

### Services (`services.json`)

Rich text is represented as arrays. The supported objects are:

- `{ "strong": "text to emphasize" }` — bold text
- `{ "blue": "text" }` and `{ "royal": "text" }` — existing brand-color spans
- `{ "break": true }` — a line break

Translate the text inside the appropriate string or object, but preserve the array order and these formatting objects. Do not put HTML into these fields.

### Imprint and common UI

`imprint.ts` contains legal text and page metadata for each locale. Keep paragraph counts, section keys, and shared company/contact data intact. Changes to cookies or consent controls belong in `common.ts`; do not modify consent logic or storage keys for copy edits.

## Validation

Run from the project root:

```sh
npm run check
npm run lint
npm test
```

`npm test` builds the site and checks generated localized pages, equivalent language-switch links, canonical and `hreflang` metadata, sitemap entries, redirects, and interface behavior. If changing map-controller code (not just `map.ts` strings), also run:

```sh
node --check public/map/js/main.js
```

After automated checks pass, inspect the changed pages in a browser at desktop and narrow mobile widths. Verify text wrapping, link destinations, headings, and accented characters. For routing or redirect changes, test the deployed Azure preview as well: the local test suite validates configuration but does not emulate Azure's live routing behavior.

## Editorial review

The original editorial Markdown files are under `add/lang/`, but `add/` is ignored by Git and excluded from CI triggers. Builds use only the tracked files under `src/i18n/`; they do not parse or fetch `add/lang/`.

Before publication, consult the editorial-review section in `documentation/Internationalization.md` for known terminology and factual issues in the supplied translations. Preserve wording during routine edits unless an authorized reviewer approves a correction.
