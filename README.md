# Euro-Center Web

Official Astro-based production website for Euro-Center global assistance services, live at [euro-center.com](https://www.euro-center.com). The project contains public company pages, services, career vacancies, legal notices, insurer live chats, feedback questionnaires, claim notification forms, and an interactive global office map.

## Requirements

- Node.js `>=22.12.0`
- npm

## Installation

Run commands from the project root:

```sh
npm install
```

## Development

Start the Astro development server in background mode:

```sh
npm run astro -- dev --background
```

Manage the background server with:

```sh
npm run astro -- dev status
npm run astro -- dev logs
npm run astro -- dev stop
```

The site is available at `http://localhost:4321`.

## Available Commands

| Command                             | Description                                     |
| ----------------------------------- | ----------------------------------------------- |
| `npm install`                       | Install project dependencies                    |
| `npm run astro -- dev --background` | Start the development server in background mode |
| `npm run astro -- dev status`       | Show development server status                  |
| `npm run astro -- dev logs`         | Show development server logs                    |
| `npm run astro -- dev stop`         | Stop the background development server          |
| `npm run build`                     | Build the static production site in `dist/`     |
| `npm run preview`                   | Preview the production build locally            |
| `npm test`                          | Build site and run Node automated test suite    |
| `npm run check`                     | Run Astro and TypeScript diagnostic type checks |
| `npm run lint`                      | Run ESLint with recommended JS/TS/Astro rules   |
| `npm run format`                    | Auto-format codebase using Prettier             |
| `npm run astro -- --help`           | Show Astro CLI help                             |

## Environments & Deployment Status

- **Production Host:** `https://www.euro-center.com` (and `https://euro-center.com`), live in production on Azure Static Web Apps (replacing legacy WordPress).
- **Staging / Preview Environments:** Azure Static Web Apps preview environments generated per PR/deployment branch (e.g. `https://gentle-forest-0542aab03.7.azurestaticapps.net/`).
- **CI/CD Pipeline:** Managed in Azure DevOps via `azure-static-web-apps-gentle-forest-0542aab03.yml`. Pushes to `master` automatically run quality gates (`npm ci`, `npm run lint`, `npm run check`, `npm test`, `npm audit --audit-level=high`, artifact checks) and deploy directly to Azure Static Web Apps production.
- **Claim Notification Handling:** Client-side claim notification form submission (`/new-claim-form/`, `/new-claim-form-th/`) is gated with client-side validation and file attachment security, directing users to verified direct assistance email (`help@euro-center.com`) and local assistance offices pending secure backend API integration.

## Route Inventory (24 Surfaces)

### Core Content Pages

- `/` — Homepage with hero slider, services, case studies, animated counters, and interactive map
- `/about/` — About Us page
- `/services/` — Services page
- `/brochures/` — PDF Brochures library
- `/news/` — News & publications list (content collection `news`)
- `/career/` — Career vacancies overview
- `/career/[id]/` — Dedicated job vacancy detail pages (content collection `vacancies`, e.g. `/career/german-speaking-coordinator-capetown/`)
- `/help/` — Help center & video tutorials
- `/privacy/` — Privacy Policy & cookie disclosure (GDPR compliance)
- `/imprint/` — Legal notice & company registration information (Imprint / Impressum)
- `/404/` (`/404.html`) — Custom 404 Not Found page (configured with Azure SWA HTTP 404 responseOverrides)

### Translated Company Pages

Home, About, Services, and Imprint are available in English (existing URLs), German (`/de/`), Spanish (`/es/`), and French (`/fr/`). Other routes remain unchanged. The footer language dropdown preserves the current page and appears only on these four page types, on both desktop and mobile.

Translations are maintained in `src/i18n/` and rendered by shared templates in `src/components/pages/`. See [Internationalization](documentation/Internationalization.md) for the route architecture, editing instructions, validation, and supplied translations requiring editorial review before publication.

### Claim Notification Pages

- `/new-claim-form/` — English claim notification form (direct contact fallback enabled)
- `/new-claim-form-th/` — Thai claim notification form (direct contact fallback enabled)

### Insurer Live Chats (Genesys Cloud / TrueEngage)

- `/chat-023/`, `/chat-030/`, `/chat-060/`, `/chat-081/`, `/chat-154/`, `/chat-158/`

### Feedback & Internal Operations Forms (Microsoft Forms)

- `/nps-060/` — NPS Czech feedback questionnaire
- `/nps-100/` — NPS Spanish feedback questionnaire
- `/staff-form/` — Internal employee form
- `/holidays/` — Holiday schedule form

### Standalone Assets

- `/map/` (`/map/index.html`) — Standalone SVG offices map document

## Project Structure

```text
/
├── public/
│   ├── download/                   # Customer guides, activation video and PDFs
│   ├── map/
│   │   ├── assets/                 # Map SVG assets and office pins
│   │   ├── css/styles.css          # Map-specific stylesheet
│   │   ├── js/                     # Map controller and fallback data
│   │   ├── *.json                  # Map paths, offices and country data
│   │   └── index.html               # Standalone map document
│   ├── outlook/                    # Email signatures, logos and holiday banners
│   ├── video/                      # Public video assets
│   ├── staticwebapp.config.json    # Azure SWA routing, 301 redirects & security headers
│   └── robots.txt
├── src/
│   ├── assets/                     # Images and SVGs processed and optimized by Astro
│   ├── components/
│   │   ├── chats/                  # Insurer live chat widget embed components
│   │   ├── forms/                  # Microsoft Forms embeds
│   │   ├── Header.astro            # Global navigation header
│   │   ├── Footer.astro            # Global footer
│   │   ├── HeroSlider.astro        # Homepage hero feature slider
│   │   ├── StatsCounter.astro      # Homepage animated stats counters
│   │   ├── ServiceRows.astro       # Homepage service segment rows
│   │   ├── InteractiveMap.astro    # Embedded interactive world map
│   │   ├── CaseStudies.astro       # Homepage case studies carousel
│   │   ├── CookieConsent.astro     # GDPR-compliant cookie consent banner
│   │   ├── GoogleAnalytics.astro   # Consent-gated Google Analytics 4 integration
│   │   └── VideoPlayer.astro       # Accessible video player component
│   ├── content/                    # Content collections
│   │   ├── news/                   # News and press releases Markdown files
│   │   └── vacancies/              # Job vacancies Markdown files
│   ├── layouts/
│   │   └── Layout.astro            # Base HTML layout with SEO & OpenGraph
│   ├── pages/                      # Static routes (index, about, services, career, imprint, etc.)
│   ├── scripts/
│   │   ├── claim-form.js           # Claim notification form logic & file attachments
│   │   ├── mobile-nav.js           # Global mobile navigation handler
│   │   └── home-interactive.js     # Homepage animations & sliders
│   └── styles/
│       ├── styles.css              # Main stylesheet entry point
│       └── modules/                # Modular CSS (base, header, footer, page-specific modules)
├── tests/                          # Automated Node.js test suite
│   ├── analytics-consent.test.mjs  # GA4 consent gating and GDPR verification
│   ├── claim-file-upload.test.mjs  # File upload validation & security
│   ├── map-loading.test.mjs        # Map resource loading, retry and error handling
│   ├── page-styles.test.mjs        # CSS modularization & scope isolation tests
│   └── redirects.test.mjs          # Azure SWA 301 redirects and 404 responseOverrides
├── AGENTS.md
├── package.json
└── README.md
```

## Interactive Map

The embedded map is rendered on the homepage and uses static resources from `public/map`.

### Resource paths

- Stylesheet: `/map/css/styles.css`
- Controller: `/map/js/main.js`
- JSON data: `/map/map-paths.json`, `/map/offices-structured.json`, `/map/countries.json`
- Office pins: `/map/assets/dark-blue.svg` and `/map/assets/pin-green.svg`

All offices use `dark-blue.svg` as their default pin. `pin-green.svg` is used only for the currently selected office.

The embedded controller loads when the map approaches the viewport; the standalone page loads it immediately. Map JSON requests run in parallel, and both views offer a retry when loading fails. When changing map JS or CSS, update the `?v=` query on both embedded and standalone URLs so browsers do not reuse the previous version for up to a day.

### Updating office data

Office data lives in a single source of truth: `public/map/offices-structured.json`. The map loads it (and the other JSON files) via `fetch()` at runtime, so no other data file needs to be kept in sync.

Verify the rendering rules in `public/map/js/main.js`. Some offices have dedicated formatting rules for their address and office-hours text.

Do not restore type-based pin selection or references to the former `pin-1`, `pin-2` or `pin-3` assets.

### Map validation

After changing map JavaScript or data, run:

```sh
node --check public/map/js/main.js
npm run build
```

The JSON files should also be valid JSON and the map resources should be reachable under `/map/...`.

## Static Assets and Astro Imports

- Files in `public/` are served from the site root and should use absolute URLs such as `/map/...` or `/video/...`.
- Files in `src/assets/` should be imported into Astro components and referenced through the imported asset URL.
- Avoid legacy paths such as `src/assets/...`, Windows-style paths, and relative `assets/...` paths in Astro markup.

## Code Quality & Tooling

To maintain code consistency and prevent regressions, the project enforces automated checks:

- **ESLint**: Static code analysis for JS/TS and `.astro` files via `eslint-plugin-astro`.
- **Prettier**: Code formatting using `prettier-plugin-astro`.
- **TypeScript & Astro Check**: Static type checking and diagnostic checks via `astro check`.
- **Husky & lint-staged**: Intercepts `git commit` to automatically format and lint staged files before committing.
- **Automated Test Suite**: Node.js test runner (`npm test`) covering analytics consent, claim form file handling, map loading resilience, scoped page stylesheet isolation, and SWA redirect mappings.

### Code Quality Commands

| Command          | Description                                                  |
| ---------------- | ------------------------------------------------------------ |
| `npm run lint`   | Run ESLint checks                                            |
| `npm run format` | Auto-format codebase using Prettier                          |
| `npm run check`  | Run Astro TypeScript diagnostics                             |
| `npm test`       | Build site and run automated test suite (`tests/*.test.mjs`) |

## Documentation

- [Astro documentation](https://docs.astro.build)
- [Astro project structure](https://docs.astro.build/en/basics/project-structure/)
- [Astro routing](https://docs.astro.build/en/guides/routing/)
- [Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Astro styling](https://docs.astro.build/en/guides/styling/)
