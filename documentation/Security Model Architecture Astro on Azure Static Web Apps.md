# Security Model Architecture: Euro-Center Web (Astro on Azure Static Web Apps)

**Project:** `ec-astro-web`  
**Target Production:** `https://www.euro-center.com` (currently served by legacy WordPress; DNS cutover to Azure Static Web Apps is scheduled post-audit)  
**Active Verification Environment:** Azure Static Web Apps staging slot 7 (`https://gentle-forest-0542aab03.7.azurestaticapps.net/`)  
**Configuration source of truth:** `public/staticwebapp.config.json` (all security headers and CSP rules are verified live on Azure SWA edge)

## 1. Executive Summary & Threat Model

The Euro-Center website is a pre-rendered **static Astro** application hosted on **Azure Static Web Apps (SWA)**. Moving to a pre-rendered static asset architecture served via a globally distributed CDN reduces the attack surface by orders of magnitude compared to a dynamic, server-side CMS: traditional host-level threats — OS vulnerabilities, database injection, server-side script execution exploits — are eliminated.

```
+-------------------------------------------------------------------+
|                      USER / BROWSER                               |
+-------------------------------------------------------------------+
                              |
                     HTTPS / TLS 1.2+
                              v
+-------------------------------------------------------------------+
|            AZURE SWA GLOBAL CDN (EDGE SHIELD)                     |
|  - Edge Security Headers (CSP, HSTS, X-Frame-Options, ...)        |
|  - DDoS Protection & Automated SSL Certificate Management         |
|  - Custom Domain Routing (www.euro-center.com / staging slot)     |
|  - staticwebapp.config.json route engine (headers, fallbacks)     |
+-------------------------------------------------------------------+
        |                                       |
        v                                       v
+-----------------------------+   +------------------------------+
| STATIC ASSETS (Astro SSG)   |   | THIRD-PARTY SERVICES         |
| - Pre-rendered HTML/CSS/JS  |   | (browser-embedded, CSP-bound)|
| - /map JSON via fetch()     |   | - Genesys Cloud (chat)       |
| - Read-only edge storage    |   | - TrueEngage widget          |
| - No server, no database    |   | - Microsoft Forms iframes    |
+-----------------------------+   | - GTM / GA4 (with Consent)   |
                                  +------------------------------+
```

Key difference from the generic static-site model: this site has **no serverless API of its own** — all dynamic customer interaction is either delegated to third-party SaaS in the browser or gated, which makes the **Content-Security-Policy** the primary control surface (§4).

## 2. Attack Surface Reduction ("No-Backend" Advantage)

### 2.1 Decoupled Static Architecture

- **Pre-rendering at Build Time:** Astro compiles all pages (`/`, `/about/`, `/services/`, `/news/`, `/career/`, `/help/`, `/privacy/`, plus utility and chat pages) into immutable static assets during CI/CD (`npm run build` → `dist/`).
- **Elimination of Web Servers:** no dynamic application server (Apache, Nginx, PHP-FPM, Node) listens on public ports; the Azure Pipeline deploys with `api_location: ""` — there are no Azure Functions.
- **Database Abstraction:** no SQL/NoSQL database is connected to the public site — SQL injection and direct DB exposure are impossible. Content comes from Git-versioned Markdown/JSON at build time.
- **Runtime data:** the only client-side data loading is `fetch()` of same-origin JSON files under `/map/` (`map-paths.json`, `offices-structured.json`, `countries.json`) — no cross-origin APIs.

### 2.2 Infrastructure Management & Offloading

- **Managed OS & Runtime:** Microsoft manages the underlying infrastructure, OS patching, runtime dependencies, and edge web server software.
- **Immutability:** static files served at the edge are read-only; unauthenticated remote code execution cannot alter site files.

### 2.3 Third-Party Integration Instead of Serverless

Dynamic functionality is provided by external services embedded client-side, each requiring explicit CSP allowances (see §4):

| Service         | Purpose                                             | Pages                                | Key origins                                                                    |
| --------------- | --------------------------------------------------- | ------------------------------------ | ------------------------------------------------------------------------------ |
| Genesys Cloud   | Live chat                                           | `/chat-*`                            | `apps.mypurecloud.de`, `api.mypurecloud.de`, `wss://*.mypurecloud.de`          |
| TrueEngage      | Chat widget                                         | `/chat-*`                            | `asset.trueengage.com`, `*.trueengage.com`                                     |
| Microsoft Forms | NPS / holiday / staff forms                         | `/nps-*`, `/holidays`, `/staff-form` | `forms.office.com`                                                             |
| GTM / GA4       | Site-wide analytics (Consent Mode v2) & NPS surveys | All pages (NPS isolated)             | `www.googletagmanager.com`, `*.google-analytics.com`, `*.analytics.google.com` |

Risk controls for third parties: allowlists are strictly pinned in `staticwebapp.config.json`, analytics executes under Google Consent Mode v2 with user opt-in via a site-wide Cookie Consent Banner, and WebSocket origins are pinned to the Genesys EU region (`*.mypurecloud.de`).

### 2.4 Personal Data Handling & Claim Notification Posture

The website includes in-page claim notification forms (`/new-claim-form/`, `/new-claim-form-th/`):

- **Current Operational Posture:** Client-side form submissions are intentionally gated (`action="#"`, submit button disabled) with prominent banners directing users to verified direct email (`help@euro-center.com`) and local assistance offices. These routes are marked `noindex, nofollow` and excluded from the sitemap. This eliminates any risk of unauthenticated or unencrypted transmission of sensitive health/travel insurance data over unverified endpoints.
- **Future Integration Requirements:** If in-browser form transmission is reactivated, it must target an authenticated, encrypted, and rate-limited backend (e.g. Azure Functions with managed identity) following GDPR and EDPB data minimization guidelines.

## 3. Access Control & Network Restrictions

### 3.1 Public Site Posture

The site is fully public; there is no login, admin UI, or member area in the codebase (`src/pages` contains only public pages). SWA's built-in `allowedRoles` route rules are therefore **not currently used**. If a restricted section is ever added (e.g., `/internal/*`), enforce it via `routes` entries with `allowedRoles` and SWA authentication (Microsoft Entra ID), for example:

```json
{ "route": "/internal/*", "allowedRoles": ["authenticated"] }
```

### 3.2 Network Isolation (Optional)

For restricted future sections, SWA Standard SKU supports edge-level **IP allowlisting** (`networking.allowedIpRanges`) and **private endpoints** for backend APIs. The current configuration intentionally leaves the site open to all ranges.

## 4. Edge HTTP Security Headers & Content Security Policy

All headers are injected at the SWA edge for **every** response via the `globalHeaders` block of `public/staticwebapp.config.json`.

### 4.1 Global Security Headers (as deployed)

| **Header**                    | **Value (current)**                        | **Defensive Function**                                                                                       |
| ----------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| **Content-Security-Policy**   | see §4.2                                   | Restricts unauthorized script execution, style injection, and cross-origin resource loading (XSS mitigation) |
| **Strict-Transport-Security** | `max-age=31536000; includeSubDomains`      | Forces all connections over HTTPS for one year                                                               |
| **X-Content-Type-Options**    | `nosniff`                                  | Blocks MIME-sniffing of response payloads                                                                    |
| **X-Frame-Options**           | `SAMEORIGIN`                               | Allows framing only by the site's own origin                                                                 |
| **Referrer-Policy**           | `strict-origin-when-cross-origin`          | Strips paths/query from Referer on cross-origin requests                                                     |
| **Permissions-Policy**        | `camera=(), microphone=(), geolocation=()` | Disables access to sensitive hardware/browser APIs                                                           |

> **Note on `X-Frame-Options`:** the value `SAMEORIGIN` is deliberately chosen over `DENY` and pairs with `frame-ancestors 'self'` in the CSP. If the site never needs to be framed by itself, both can be tightened to `DENY` / `'none'` — but never to a value that would conflict with embedding flows the site relies on. (Third-party iframes that _we_ embed, e.g. Microsoft Forms, are governed by `frame-src`, not `frame-ancestors`.)

### 4.2 Global Content-Security-Policy (default for all pages)

```
default-src 'self';
script-src 'self' 'unsafe-inline' https://apps.mypurecloud.de https://www.googletagmanager.com;
style-src 'self' 'unsafe-inline';
img-src 'self' data: https://apps.mypurecloud.de https://api.mypurecloud.de https://www.googletagmanager.com https://*.google-analytics.com;
media-src 'self';
font-src 'self' https://apps.mypurecloud.de;
connect-src 'self' https://*.mypurecloud.de wss://*.mypurecloud.de https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com;
frame-src https://apps.mypurecloud.de https://forms.office.com;
worker-src 'self' blob:;
object-src 'none';
base-uri 'self';
form-action 'self';
frame-ancestors 'self'
```

**Directive rationale:**

1. **default-src 'self'** — everything not explicitly allowed must come from the site's own origin.
2. **script-src 'self' 'unsafe-inline' https://apps.mypurecloud.de** — local scripts plus the Genesys Cloud loader. `unsafe-inline` is retained because Astro-generated inline scripts/JSON-LD are not nonce- or hash-based today; the hardening path is to introduce hashes for all inline scripts.
3. **style-src / font-src 'self'** — self-hosted fonts in `/fonts/*`; the Genesys style origin is allowed only where the widget needs it.
4. **img-src 'self' data:** — local images, base64 data URIs, and Genesys widget imagery.
5. **connect-src 'self' https://\*.mypurecloud.de wss://\*.mypurecloud.de** — same-origin `fetch()` (map JSON) plus Genesys REST and **secure WebSocket** chat channels.
6. **frame-src** — chat iframe (Genesys) and Microsoft Forms iframes only.
7. **worker-src 'self' blob:** — service workers/web workers created by widgets from blob URLs.
8. **object-src 'none'** — no legacy plugins (Flash, applets).
9. **base-uri 'self' / form-action 'self' / frame-ancestors 'self'** — anti-injection of `<base>` hijacks, form exfiltration to foreign hosts, and third-party framing.

### 4.3 Route-Scoped CSP Overrides

Two route families deliberately **relax** the CSP because their functionality requires additional providers — the relaxation is scoped to those routes only, keeping core pages strict:

**`/nps-*` (NPS surveys):** adds Microsoft Forms iframe support and Google Tag Manager / GA4:

```
script-src  'self' 'unsafe-inline' https://www.googletagmanager.com
img-src     'self' data: https://www.googletagmanager.com https://*.google-analytics.com
connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com
frame-src   https://forms.office.com
```

**`/chat-*` (chat landing pages):** adds the TrueEngage widget runtime alongside Genesys:

```
script-src  ... https://asset.trueengage.com https://cdn.jsdelivr.net https://webrtc.github.io
style-src   ... https://fonts.googleapis.com https://*.fontshare.com https://asset.trueengage.com https://cdn.jsdelivr.net
img-src     ... https://*.trueengage.com
font-src    ... https://fonts.gstatic.com https://*.fontshare.com
connect-src ... https://*.trueengage.com https://api.ipify.org https://cdn.jsdelivr.net
```

**Maintenance rule:** every new third-party origin must be added to the narrowest applicable CSP block — prefer a route override over widening the global policy. Validate with browser DevTools (console CSP violations) and a CSP evaluator after each change.

## 5. Identity & Access Management (Least Privilege)

Access to the three planes is separated:

### 5.1 Azure DevOps (Code & Pipeline)

- **Project:** `EC Website` — Azure DevOps organization `euro-center`.
- **Git contributors:** write access granted only to active maintainers; branch `master` protected (see _Code-to-Production Deployment Workflow_ document).
- **Pipeline service connections:** the pipeline authenticates to the SWA **only** via the deployment-token variable group — no broader Azure RBAC service connection is required for deployment.

### 5.2 Azure Portal (Resource Plane)

Apply Azure RBAC on the Static Web App resource:

| Role                              | Assignee               | Scope                                |
| --------------------------------- | ---------------------- | ------------------------------------ |
| Website Contributor / Contributor | Development team       | SWA resource only (not subscription) |
| Reader                            | Auditors, stakeholders | Resource group                       |
| Owner                             | Platform admins        | Resource group                       |

- Principle of **least privilege**: no user holds Owner on the subscription purely for site management.
- Enable **Microsoft Defender for Cloud** and activity logs on the subscription; export audit logs to Log Analytics.

### 5.3 Deployment Tokens (Secret Hygiene)

- The production token (`AZURE_STATIC_WEB_APPS_API_TOKEN_GENTLE_FOREST_0542AAB03`) lives in the protected DevOps variable group `Azure-Static-Web-Apps-gentle-forest-0542aab03-variable-group`.
- **Never** store tokens in: Git history, `azure-static-web-apps-*.yml`, committed `.env` files, documentation, or plain (non-secret) pipeline variables.
- Rotate tokens after staff departures and at least annually; regenerate after any suspected leak (also covered in the DR checklist, §5).
- Grant only the specific pipeline access to the variable group (no "allow access to all pipelines").

## 6. Hardening Rules & Additional Controls

1. **Dependency & Tooling Safety:** lock toolchain versions (Node `22.x` pinned in `.nvmrc`), `npm ci` in CI to respect `package-lock.json`, and periodic `npm audit` review. Add Dependabot/Renovate-style update cadence if not already scheduled.
2. **Supply-Chain Hygiene:** the site deliberately self-hosts fonts, map assets, and CSS — only Genesys, TrueEngage, Forms, and GTM origins are external. Any new CDN dependency must be reviewed and CSP-listed.
3. **CI/CD as Gatekeeper:** the only path to production is `master` → `AzureStaticWebApp@0`. There is no manual "publish" of files, so no unreviewed content reaches the CDN. (Introduce staging + approval stages per the Deployment Workflow document.)
4. **Registry/Repo Isolation:** content and code live only in Azure Repos; no public forks. Configure Azure DevOps security defaults (disable public package feeds, protect pipeline runs).
5. **Map Data Integrity:** `public/map/*.json` is the single source of truth for the office map, fetched same-origin only (`connect-src 'self'`) — external feeds cannot inject office data.
6. **Client-side form handling:** forms post to Microsoft Forms / Genesys-hosted endpoints under `form-action 'self'` for site forms and iframe submission for embedded forms; no custom form posts to arbitrary hosts.
7. **Content Updates:** news content flows through the `src/content/news/` collection with schema validation by Astro's content layer — no runtime CMS write path exists.

## 7. Vulnerability Management & Monitoring

- **Monthly scans:** run `npm audit` and a static dependency scan; triage high/critical findings within 7 days.
- **CSP reporting (recommended next step):** add a `report-uri`/`report-to` endpoint or log CSP violations through GTM where feasible, then review violations for injection attempts.
- **Azure monitoring:** enable diagnostic settings on the SWA resource (HTTP logs, application logs) and route to Log Analytics; set alerts on 4xx/5xx spikes and unusual bandwidth.
- **Third-party status monitoring:** subscribe to status pages for Genesys Cloud, TrueEngage, and Microsoft 365 (forms/chat incidents surface as user reports first).
- **Secret scanning:** enable push protection/secret scanning in the DevOps organization to catch leaked deployment tokens.

## 8. Compliance & Data Protection

- **GDPR:** the site is informational; personal data handling is limited to third-party processors — chat transcripts (Genesys Cloud, EU region `apps.mypurecloud.de`), survey responses (Microsoft Forms), and analytics (GA4 governed by Google Consent Mode v2). Data-processing agreements and retention settings are managed in those tenants.
- **Cookies/consent:** analytics cookies are managed via a site-wide Cookie Consent Banner adhering to Google Consent Mode v2 (`analytics_storage: denied` until explicit user consent is granted). Users may inspect or revoke consent at any time via the Cookie Settings footer control.
- **Hosting data residency:** Azure SWA + Genesys EU region keep primary processing in European Azure/Genesys regions.

## 9. Summary: Security Checklist

- [x] Pre-rendered static build; no server-side runtime or database to patch.
- [x] TLS enforced with HSTS (1 year, includeSubDomains).
- [x] Global CSP with `default-src 'self'`, anti-framing, MIME-sniffing, referrer, and permissions policies.
- [x] Route-scoped CSP relaxation limited to `/nps-*` and `/chat-*`.
- [x] Deployment tokens stored as DevOps secrets only.
- [x] Branch-protected `master` with quality-gated CI/CD.
- [ ] Replace `unsafe-inline` with script/style hashes (medium-term hardening).
- [ ] Add CSP violation reporting and Azure diagnostic logs/alerts.
- [ ] Add automated dependency-update and `npm audit` cadence.
- [ ] Document token-rotation schedule and third-party tenant ownership.

## Appendix A. Source References

- **Azure Static Web Apps security concepts:** https://learn.microsoft.com/azure/static-web-apps/security-concepts
- **Azure Static Web Apps authentication & authorization:** https://learn.microsoft.com/azure/static-web-apps/authentication-authorization
- **Azure Static Web Apps configuration file (`staticwebapp.config.json`):** https://learn.microsoft.com/azure/static-web-apps/configuration
- **Content Security Policy (MDN):** https://developer.mozilla.org/docs/Web/HTTP/CSP
- **CSP evaluator:** https://csp-evaluator.withgoogle.com
- **OWASP Secure Headers Project:** https://owasp.org/www-project-secure-headers/
- **Security headers verification:** https://securityheaders.com
- **Astro documentation:** https://docs.astro.build
