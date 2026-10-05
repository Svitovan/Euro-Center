# Architecture Diagram and Specification: Euro-Center Web (Astro on Azure Static Web Apps)

**Project:** `ec-astro-web` — Euro-Center global assistance services website  
**Target Production Domain:** https://www.euro-center.com (currently served by legacy WordPress; DNS cutover to Azure Static Web Apps is pending final sign-off)  
**Active Verification Environment:** Azure Static Web Apps staging slot 7 (https://gentle-forest-0542aab03.7.azurestaticapps.net/)  
**Stack:** Astro 7 (static output) · Node.js ≥ 22.12 · Azure DevOps Repos & Pipelines · Azure Static Web Apps

## 1. Executive Summary

This document presents the architecture of the **Euro-Center public website**, built with the **Astro Framework** in fully static (SSG) mode and deployed to **Azure Static Web Apps (SWA)** — resource `gentle-forest-0542aab03`.

The architecture follows the **Jamstack** methodology: every page is pre-rendered to HTML/CSS/JS at build time, so no application server, database, or serverless backend is exposed on the public perimeter. Dynamic customer interactions are handled as follows:

- **Third-Party SaaS Integrations (browser-side, CSP-controlled):**
  - **Genesys Cloud** (`*.mypurecloud.de`, WebSockets `wss://*.mypurecloud.de`) — live chat
  - **TrueEngage** (`*.trueengage.com`, `asset.trueengage.com`) — auxiliary chat widget
  - **Microsoft Forms** (`forms.office.com`) — NPS, holiday, and staff form iframes
  - **Google Tag Manager / GA4** — analytics governed by Cookie Consent banner
- **Claim Notification Posture:** Client-side claim notification forms (`/new-claim-form/`, `/new-claim-form-th/`) are intentionally gated (`action="#"`, submit button disabled) with prominent banners directing users to verified direct email (`help@euro-center.com`) and local assistance offices, pending secure backend integration.

All source control and CI/CD run inside the **Azure DevOps** ecosystem: Azure Repos project **`EC Website`** (default branch **`master`**) and the pipeline `azure-static-web-apps-gentle-forest-0542aab03.yml`.

## 2. Architecture Diagram (Mermaid)

```mermaid
flowchart TD
    subgraph DEV["💻 Development & Source Code"]
        A["Developer workstation"]
        B["Azure Repos — EC Website<br/>(branch: master)"]
        A -->|"git commit (Husky + lint-staged:<br/>prettier + eslint --fix)"| B
        A -->|"git push / PR"| B
    end

    subgraph CICD["⚙️ CI/CD — Azure Pipelines"]
        C["Quality & Security Gates<br/>npm run lint · npm run check<br/>npm test · npm audit"]
        D["Astro build & verify<br/>dist/ validation"]
        E["Immutable dist/ artifact"]
        F{"Branch / Reason"}
        G["SWA staging slot 7<br/>gentle-forest-0542aab03.7..."]
        H["Production SWA<br/>gentle-forest-0542aab03"]
        B -->|"trigger / pr: master"| C
        C --> D --> E -->|"AzureStaticWebApp@0 (skip_app_build)"| F
        F -->|"PullRequest / Staging"| G
        F -->|"IndividualCI / Manual (master)"| H
    end

    subgraph EDGE["🌐 Edge & Traffic Delivery"]
        U["User / Browser"]
        DNS["Azure DNS / Cloudflare<br/>www.euro-center.com"]
        U -->|"HTTPS"| DNS
        DNS -->|"CNAME → gentle-forest-0542aab03<br/>.azurestaticapps.net"| H
    end

    subgraph SWA["☁️ Azure Static Web App"]
        O["Static content origin<br/>HTML · CSS · JS · /map · /video · /docs · /fonts · /news (PDFs)"]
        CONFIG["public/staticwebapp.config.json<br/>CSP · cache rules · 404 fallback"]
        H --> O
        O --- CONFIG
    end

    subgraph THIRD["🔌 Third-party services (browser-side, CSP-governed)"]
        GEN["Genesys Cloud<br/>apps/api.mypurecloud.de"]
        TE["TrueEngage widget<br/>asset.trueengage.com"]
        MSF["Microsoft Forms<br/>forms.office.com"]
        GA["GTM / GA4<br/>googletagmanager.com"]
    end

    O -.->|"chat pages /chat-*"| GEN
    O -.->|"chat pages /chat-*"| TE
    O -.->|"form iframes: /nps-*, /holidays,<br/>/staff-form"| MSF
    O -.->|"nps pages only"| GA

    classDef devStyle fill:#e1f5fe,stroke:#0288d1,stroke-width:2px,color:#01579b;
    classDef cicdStyle fill:#fff3e0,stroke:#f57c00,stroke-width:2px,color:#e65100;
    classDef edgeStyle fill:#e8f5e9,stroke:#388e3c,stroke-width:2px,color:#1b5e20;
    classDef swaStyle fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px,color:#4a148c;
    classDef thirdStyle fill:#fffde7,stroke:#f9a825,stroke-width:2px,color:#f57f17;
    class A,B devStyle;
    class C,D,E,F,G,H cicdStyle;
    class U,DNS edgeStyle;
    class O,CONFIG swaStyle;
    class GEN,TE,MSF,GA thirdStyle;
```

## 3. Detailed Architecture Layer Description

### 3.1. Development & Automation Tier (Azure DevOps CI/CD)

- **Code hygiene (local)**:
  - **Husky `pre-commit`** hook runs **lint-staged**: `prettier --write` on staged `*.{js,ts,astro,json,css,md}` and `eslint --fix` on staged `*.{js,mjs,cjs,ts,astro}`.
  - Node version is pinned via `.nvmrc` (`22`) and `engines.node >= 22.12.0` in `package.json`.
- **Version control**: enterprise **Azure Repos** Git repository `EC Website`, default and only long-lived branch: **`master`**.
- **Build & deploy pipeline** (`azure-static-web-apps-gentle-forest-0542aab03.yml`):
  - `trigger` and `pr` both target `master` with exclusions for markdown/docs/add paths.
  - CI job builds locally with Node 22.x, runs `npm run lint`, `npm run check`, `npm test`, `npm audit --audit-level=high`, verifies emitted `dist/` artifacts, and deploys via `AzureStaticWebApp@0` with `app_location: "/dist"`, `skip_app_build: true`, `skip_api_build: true`, and `production_branch: "master"`.
  - Authentication uses the SWA deployment token stored as secret variable `AZURE_STATIC_WEB_APPS_API_TOKEN_GENTLE_FOREST_0542AAB03` in the **variable group** `Azure-Static-Web-Apps-gentle-forest-0542aab03-variable-group`.
- **Local quality commands**: `npm run lint` (ESLint incl. `eslint-plugin-astro`), `npm run check` (Astro/TypeScript diagnostics), `npm test` (build + Node test suite), `npm run build`, `npm run preview`.
- **Preview environments**: SWA staging URLs are generated automatically for builds; the target model (PR validation + staging verification before production) is described in the _Code-to-Production Deployment Workflow_ document.

### 3.2. Delivery & Edge Tier

- **DNS & routing**: custom domain `www.euro-center.com` bound to the SWA default hostname `gentle-forest-0542aab03.azurestaticapps.net` (see the _Define DNS & routing strategy_ document).
- **SSL/TLS**: free, auto-renewed Azure-managed certificate for the custom domain; HSTS enforced via `staticwebapp.config.json`.
- **CDN**: SWA includes a built-in global anycast CDN. Static build output under `/_astro/*` is content-hashed and cached for one year (`immutable`); map, video, PDF and font assets carry per-route cache TTLs (see §3.3). A separate Azure Front Door / Cloudflare layer is optional, not currently required.

### 3.3. Hosting & Content Tier (Azure Static Web Apps)

- **Static content origin** — everything is pre-rendered by `npm run build` into `dist/`:
  - Pages: `/` (hero slider, services, case studies, interactive map), `/about/`, `/services/`, `/news/`, `/career/`, `/brochures/`, `/help/`, `/privacy/`, claim notification forms (`/new-claim-form/`, `/new-claim-form-th/`), utility pages `/holidays/`, `/staff-form/`, six chat landing pages (`/chat-023/`, `/chat-030/`, `/chat-060/`, `/chat-081/`, `/chat-154/`, `/chat-158/`), NPS surveys (`/nps-060/`, `/nps-100/`) and a custom `404`.
  - `public/` assets: `map/` (interactive office map — JSON data files are the single source of truth, loaded via `fetch()` at runtime), `video/`, `docs/` and `news/` (PDF library), `fonts/`, `images/`.
  - **Sitemap**: `@astrojs/sitemap` generates `sitemap-index.xml` for `https://www.euro-center.com`, excluding internal pages (`/chat-*`, `/nps-*`, `/staff-form`, `/holidays`).
- **No serverless API**: `api_location` is empty; there are no Azure Functions. All interactive flows are third-party browser widgets (§1) or static forms.
- **Configuration file** (`public/staticwebapp.config.json`, copied to the site root at build):
  - Global security headers (CSP, HSTS, `X-Frame-Options: SAMEORIGIN`, `nosniff`, referrer & permissions policies).
  - **Route-scoped CSPs**: relaxed policies for `/nps-*` (Microsoft Forms + GTM/GA) and `/chat-*` (Genesys Cloud + TrueEngage).
  - **Per-route cache rules**: `/_astro/*` → 1 year immutable; `/fonts/*` → 1 year; `/map/assets/*` → 7 days; `/map/js|css/*` → 1 day; `/map/*` (runtime-fetched JSON) → 1 hour; `/video/*`, `/docs/*`, `/news/*` → 7 days; `/favicon*`, `/og-default*` → 7 days.
  - `responseOverrides`: custom 404 handler returns `/404.html` with HTTP 404 status (no SPA soft-404 `navigationFallback`).

### 3.4. Observability & Security Tier

- **Reduced attack surface**: no publicly exposed database or application server; static files are read-only at the edge. The full threat model and header specification are in the _Security Model Architecture_ document.
- **Client-side monitoring (target state)**: Azure Application Insights is not currently integrated. Recommended next step is browser SDK telemetry for JS error tracking and availability checks of `/`, `/about/`, `/services/` and the runtime-fetched `/map/*.json` endpoints.

## 4. Disaster Recovery & Rollback Summary

Full procedures are in the _Deployment Rollback & Disaster Recovery Protocol_ document. In short:

1. **Instant rollback (< 1 min)**: redeploy the last known-good `dist/` artifact (`swa deploy`) or trigger `git revert` on `master`, which re-runs the pipeline.
2. **Edge resilience**: SWA's global CDN keeps pre-rendered assets serving through localized compute failures; a second SWA origin in a paired region behind Azure Front Door is the documented multi-region failover path.
