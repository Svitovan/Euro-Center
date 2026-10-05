# Euro-Center Web

Astro-based website for Euro-Center global assistance services. The project contains the public homepage, About Us and Services pages, shared layout components, and an interactive global office map.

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
| `npm run astro -- --help`           | Show Astro CLI help                             |

## Environments & Deployment Status

- **Target Production Host:** `https://www.euro-center.com` (currently served by legacy WordPress; DNS cutover to Azure Static Web Apps is pending final release sign-off).
- **Active Pre-Production Staging:** Azure Static Web Apps staging slot 7 at `https://gentle-forest-0542aab03.7.azurestaticapps.net/`.
- **CI/CD Quality Gates:** Managed in Azure DevOps via `azure-static-web-apps-gentle-forest-0542aab03.yml` (enforcing clean install, lint, check, tests, and npm audit gates before deployment).
- **Claim Handling Posture:** Client-side claim form submission is temporarily gated (`action="#"`, submit button disabled) directing users to verified direct email (`help@euro-center.com`) and local assistance offices, pending secure backend integration.

## Route Inventory (22 Surfaces)

### Core Content Pages

- `/` — Homepage with hero slider, services, case studies and interactive map
- `/about/` — About Us page
- `/services/` — Services page
- `/brochures/` — PDF Brochures library
- `/news/` — News & publications list
- `/career/` — Career vacancies
- `/help/` — Help center & video tutorials
- `/privacy/` — Privacy Policy & cookie disclosure
- `/404/` (`/404.html`) — Custom 404 Not Found page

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
│   ├── map/
│   │   ├── assets/                 # Map SVG assets and office pins
│   │   ├── css/styles.css          # Map-specific stylesheet
│   │   ├── js/                     # Map controller and fallback data
│   │   ├── *.json                  # Map paths, offices and country data
│   │   └── index.html               # Standalone map document
│   └── video/                      # Public video assets
├── src/
│   ├── assets/                     # Images and SVGs processed by Astro
│   ├── components/
│   │   ├── Header.astro            # Global navigation header
│   │   ├── Footer.astro            # Global footer
│   │   ├── HeroSlider.astro        # Homepage hero feature slider
│   │   ├── StatsCounter.astro      # Homepage animated stats counters
│   │   ├── ServiceRows.astro       # Homepage service segment rows
│   │   ├── InteractiveMap.astro    # Embedded interactive world map
│   │   └── CaseStudies.astro       # Homepage case studies carousel
│   ├── content/                    # News & media content collections
│   ├── layouts/
│   │   └── Layout.astro            # Base HTML layout with SEO & OpenGraph
│   ├── pages/                      # Static routes (index, about, services, etc.)
│   ├── scripts/
│   │   ├── mobile-nav.js           # Global mobile navigation handler
│   │   └── home-interactive.js     # Homepage animations & sliders
│   └── styles/
│       └── styles.css              # Consolidated site stylesheet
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

To maintain code consistency and prevent bad commits, the project enforces automated checks:

- **ESLint**: Static code analysis for JS/TS and `.astro` files via `eslint-plugin-astro`.
- **Prettier**: Code formatting using `prettier-plugin-astro`.
- **TypeScript**: Static type checking for components and scripts.
- **Husky & lint-staged**: Intercepts `git commit` to automatically format and lint staged files before committing.

### Code Quality Commands

| Command          | Description                                                    |
| ---------------- | -------------------------------------------------------------- |
| `npm run lint`   | Run ESLint checks                                              |
| `npm run format` | Auto-format codebase using Prettier                            |
| `npm run check`  | Run Astro TypeScript diagnostics                               |
| `npm test`       | Build and test analytics consent on the homepage and NPS pages |

## Documentation

- [Astro documentation](https://docs.astro.build)
- [Astro project structure](https://docs.astro.build/en/basics/project-structure/)
- [Astro routing](https://docs.astro.build/en/guides/routing/)
- [Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Astro styling](https://docs.astro.build/en/guides/styling/)
