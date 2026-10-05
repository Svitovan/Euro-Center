# Define DNS & Routing Strategy — Euro-Center Web (Astro on Azure Static Web Apps)

## 1. URL Planning (How URLs Point to the Application)

The Euro-Center website (`ec-astro-web`) is a **pure static Astro site** (SSG, no SSR adapter), which makes **Azure Static Web Apps** the ideal hosting choice:

- **Azure Static Web Apps (current setup):** Includes a built-in global CDN (Anycast network), free SSL, and automated CI/CD via Azure Pipelines out of the box. The target production resource is `gentle-forest-0542aab03` with default URL `https://gentle-forest-0542aab03.azurestaticapps.net`. Target production domain `www.euro-center.com` is currently served by legacy WordPress pending DNS cutover; pre-production verification is actively live on Azure Static Web Apps staging slot 7 (`https://gentle-forest-0542aab03.7.azurestaticapps.net/`).
- **Azure App Service / Container Apps:** Not required — there is no Node.js SSR server, no persistent process, and no background tasks. The only dynamic behavior lives in browser-side third-party widgets (Genesys Cloud chat, TrueEngage, Microsoft Forms, GTM/GA). Client claim forms are temporarily gated with direct email/office fallbacks.

If SSR (e.g., personalization) is ever introduced, Azure Static Web Apps can host it via its managed Functions model; a move to App Service/Container Apps would only be needed for a full Node.js server.

### Traffic Flow Architecture (current)

```
Browser
  ➔ DNS (Azure DNS / Cloudflare)                       www.euro-center.com
  ➔ Azure Static Web Apps global CDN (Anycast edge)    free managed SSL, WAF-lite edge
  ➔ Azure Origin (Static Web App gentle-forest-0542aab03)
  ➔ Pre-rendered Astro content from dist/
```

Optional (target, for advanced WAF/routing): insert **Azure Front Door** or **Cloudflare** between DNS and SWA as described in §4.

## 2. Configuring Custom Domains

The site's target public hostname is **`www.euro-center.com`**, to be bound to the SWA default hostname `gentle-forest-0542aab03.azurestaticapps.net` upon DNS cutover from legacy WordPress.

### For the `www` subdomain (current configuration)

1. In the DNS provider's control panel, create a **CNAME** record:
   - **Name/Host:** `www`
   - **Value/Points to:** `gentle-forest-0542aab03.azurestaticapps.net`
2. In the Azure Portal (Static Web App `gentle-forest-0542aab03` → **Custom domains**), add `www.euro-center.com` and complete the validation.
3. Azure issues and auto-renews a **free managed certificate** for the hostname.

### For the Root/Apex Domain (`euro-center.com`)

Root domains cannot point directly to a CNAME due to DNS protocol limitations (RFC 1034). Choose one of:

- **Azure DNS / Azure Front Door:** use an **Alias** record pointing directly at the Azure resource/endpoint.
- **Cloudflare:** enable **CNAME Flattening** (Cloudflare resolves the CNAME to A records at query time).
- **Alternative:** a **TXT** record for domain-ownership validation in Azure, then map the apex to the app.

**Recommendation:** serve `https://euro-center.com` as a second custom domain on the same SWA and keep a single canonical host (`www`) for SEO, consistent with `site: "https://www.euro-center.com"` in `astro.config.mjs` and the generated `sitemap-index.xml`.

## 3. SSL/TLS Certificates (Security)

- **Azure Managed Certificates (current, recommended):** Azure provisions and auto-renews free SSL/TLS certificates for custom domains on Static Web Apps. No manual action is needed once domain ownership is verified. HSTS (`max-age=31536000; includeSubDomains`) is additionally enforced via `public/staticwebapp.config.json`.
- **Bring Your Own Certificate (BYOC):** only if the organization requires a specific CA (e.g., DigiCert EV) — upload to **Azure Key Vault** and bind to the fronting layer.
- **SSL on Cloudflare (if used):** set the SSL/TLS encryption mode to **Full (Strict)** so traffic is encrypted both user→Cloudflare and Cloudflare→Azure.

## 4. Caching and CDN Routing (Azure Front Door vs. Cloudflare)

**Current state:** no separate CDN layer is configured. SWA's built-in CDN plus the per-route `Cache-Control` rules in `public/staticwebapp.config.json` already cover the site's needs:

| Route                            | Cache-Control                         | Rationale                                               |
| -------------------------------- | ------------------------------------- | ------------------------------------------------------- |
| `/_astro/*`                      | `public, max-age=31536000, immutable` | Astro content-hashed bundles — cache forever            |
| `/fonts/*`                       | `public, max-age=31536000`            | Self-hosted web fonts rarely change                     |
| `/map/assets/*`                  | `public, max-age=604800`              | Map pins/SVGs rarely change                             |
| `/map/js/*`, `/map/css/*`        | `public, max-age=86400`               | Not hashed — 1-day TTL so map updates propagate quickly |
| `/map/*` (JSON)                  | `public, max-age=3600`                | Runtime-fetched single source of truth — keep short TTL |
| `/video/*`, `/docs/*`, `/news/*` | `public, max-age=604800`              | Large media and PDF library                             |
| `/favicon*`, `/og-default*`      | `public, max-age=604800`              | Favicons and OG image                                   |

Because the site is 100% static (no SSR routes), there are no endpoints that must bypass cache. If SSR or an API is ever added, exclude it from caching (`Cache-Control: no-store`).

### Option A: Adding Azure Front Door (AFD) — recommended if a WAF is required

Azure Front Door combines a CDN, Web Application Firewall (WAF), and global load balancer in front of the SWA origin.

1. **Create an Endpoint:** point Front Door's origin group at `gentle-forest-0542aab03.azurestaticapps.net` (origin host header preserved).
2. **Routing rules:** automatic HTTP→HTTPS redirect at the AFD level (SWA also enforces HTTPS).
3. **Caching rules:** respect origin headers — Astro hashed assets (`/_astro/*`) already emit 1-year immutable TTLs from `staticwebapp.config.json`; do not override with shorter TTLs. If overriding, keep:
   - `/_astro/*`, `/fonts/*`: aggressive caching, **Ignore query string**, TTL 1 year (`Cache-Control: public, max-age=31536000, immutable`).
   - `/map/js/*`, `/map/css/*`, `/map/*.json`: short TTL (≤ 1 day / 1 hour) so map fixes reach visitors promptly.
4. **Origin Shield:** enable to minimize load on the SWA origin — AFD reuses cached data across global edge nodes.
5. **Failover:** an AFD origin group also enables the multi-region DR pattern described in the _Deployment Rollback & Disaster Recovery Protocol_ document.

### Option B: Adding Cloudflare

1. **Proxying (orange cloud):** enable proxy for the `www` CNAME.
2. **Cache rules:**
   - URI path starts with `/_astro/` ➔ **Eligible for cache**, Edge TTL 1 month or longer (origin already sends `immutable`).
   - URI path starts with `/map/` ➔ respect origin / short Edge TTL, so `offices-structured.json` changes propagate.
3. **Brotli:** enable Brotli compression in Speed settings for JS/CSS (SWA also compresses; harmless overlap).

> Note for chat/NPS pages: any CDN layer must not strip or overwrite the route-scoped `Content-Security-Policy` headers set by `staticwebapp.config.json`, and must forward `wss://` WebSocket upgrades used by the Genesys chat.

## Summary: Launch Checklist

1. [x] **Astro Build:** assets build into `dist/` (`npm run build`); no SSR adapter configured.
2. [ ] **DNS:** `www` CNAME points to `gentle-forest-0542aab03.azurestaticapps.net`; apex `euro-center.com` uses Alias/CNAME-flattening if served.
3. [ ] **SSL:** Azure managed certificate active for `www.euro-center.com` (green lock in browser); HSTS header verified on `https://www.euro-center.com`.
4. [x] **Redirects:** HTTPS enforced by SWA (and at CDN layer if added).
5. [x] **Caching:** `/_astro/` cached long-term (immutable); `/map/js|css|*.json` short TTL; no dynamic endpoints to bypass.
6. [ ] **Sitemap consistency:** canonical host matches `site` in `astro.config.mjs` (`https://www.euro-center.com`) and `robots.txt` sitemap reference.
