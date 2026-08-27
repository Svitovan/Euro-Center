## **1\. URL Planning (How URLs Point to the Application)**

Before configuring your DNS, you need to choose your hosting option in Azure. There are two primary paths for Astro:

- **Azure Static Web Apps (SWA):** The ideal choice for Astro (for both SSG and hybrid SSR modes). SWA includes a built-in global CDN (Anycast network), free SSL, and automated CI/CD via GitHub Actions or Azure Pipelines out of the box.
- **Azure App Service / Container Apps:** Best if you have a complex Node.js SSR application that requires a persistent server environment, background tasks, or specific Docker containers.

### **Traffic Flow Architecture:**

When a user types your URL, the request travels through the following path:

Browser ➔ DNS (Cloudflare/Azure DNS) ➔ CDN/Edge Server (Front Door / Cloudflare CDN) ➔ Azure Origin (Static Web App / App Service) ➔ Astro App

## **2\. Configuring Custom Domains**

After creating your resource in Azure (e.g., a Static Web App), you will be assigned a default auto-generated URL (e.g., gentle-sea-012345.azurestaticapps.net). To bind your own domain (e.g., example.com), follow these steps:

### **For Subdomains (e.g.,** \[[www.example.com\](https://www.example.com](https://www.example.com]%28https://www.example.com)) **or** app.example.com**):**

1. Go to your DNS provider's control panel.
2. Create a **CNAME** record:
   1. **Name/Host:** www
   2. **Value/Points to:** your technical Azure URL (gentle-sea-012345.azurestaticapps.net).
3. In the Azure Portal (under the **Custom domains** section of your resource), add \[[www.example.com\](https://www.example.com](https://www.example.com]%28https://www.example.com)) and initiate the validation process.

### **For Root/Apex Domains (e.g.,** example.com**):**

Root domains cannot always point directly to a CNAME due to DNS protocol limitations (RFC 1034).

- **Using Azure DNS / Azure Front Door:** Use an **Alias** record that points directly to your Azure resource.
- **Using Cloudflare:** Enable **CNAME Flattening** (Cloudflare automatically resolves the CNAME to IP addresses when queried).
- **Alternative:** Configure a **TXT** record to verify domain ownership in Azure, allowing Azure to map the root domain directly to your app.

## **3\. SSL/TLS Certificates (Security)**

A modern website must run exclusively over HTTPS. Azure provides several options for certificate management:

- **Azure Managed Certificates (Recommended):** If you use _Azure Static Web Apps_ or _Azure Front Door_, Azure provides, configures, and automatically renews SSL/TLS certificates for your custom domains **for free**. No manual action is required once domain ownership is verified.
- **Bring Your Own Certificate (BYOC):** If your organization requires a custom certificate from a specific Certificate Authority (like DigiCert EV SSL), you can upload it to **Azure Key Vault** and bind it to your web app or Front Door.
- **SSL on Cloudflare (Full/Strict Mode):** If Cloudflare sits in front of Azure, configure the SSL/TLS encryption mode to **Full (Strict)**. This ensures traffic is encrypted from the user to Cloudflare (using Cloudflare's Edge certificate) and from Cloudflare to Azure (using Azure's free certificate).

## **4\. Caching and CDN Routing (Azure Front Door vs. Cloudflare)**

Astro generates incredibly fast static content, but configuring CDN caching at the Edge makes page loads instant worldwide.

While Azure Static Web Apps has a built-in CDN, using **Azure Front Door** or **Cloudflare** gives you advanced caching control and robust DDoS protection.

### **Option A: Routing via Azure Front Door (AFD)**

Azure Front Door combines a CDN, Web Application Firewall (WAF), and global load balancer.

1. **Create an Endpoint:** Point Front Door to your Azure hosting (origin) as the backend source.
2. **Routing Rules:** Set up an automatic redirect from HTTP to HTTPS at the AFD level.
3. **Caching Rules:**
   1. **Static Assets (**/assets/\***,** /\_astro/\***):** Configure aggressive caching (Query string caching: _Ignore query string_ or _Cache every unique URL_). Set the Time-to-Live (TTL) to 1 year (Cache-Control: public, max-age=31536000, immutable), as Astro hashes asset filenames.
   2. **Dynamic SSR Pages / API Routes:** Disable caching for dynamic routes (set Cache-Control: no-store, private) so users always fetch fresh data.
4. **Origin Shield:** Enable Origin Shield in Front Door to minimize load on your Astro origin-AFD will reuse cached data across its global edge nodes.

### **Option B: Routing via Cloudflare**

Cloudflare is highly popular for its generous free tier, ease of use, and fast global performance.

1. **Proxying (Orange Cloud):** In the Cloudflare DNS dashboard, enable the proxy status (orange cloud) for your records.
2. **Configure Cache Rules:**
   1. Create a rule targeting your Astro static assets:

URI Path starts with "/\_astro/" ➔ **Eligible for cache**, setting the Edge TTL to 1 month or longer.

1. **Configure Page Rules for SSR (if applicable):**
   1. For dynamic pages (e.g., a dashboard at /dashboard\*), create a rule: **Cache Level: Bypass**.
2. **Brotli & Auto Minify:** Turn on Brotli compression in Cloudflare Speed settings to further compress your Astro JS/CSS assets.

## **Summary: Launch Checklist**

1. \[ \] **Astro Build:** Assets are successfully built into the dist directory (or your SSR adapter is configured).
2. \[ \] **DNS:** CNAME/Alias records are correctly pointing to Azure.
3. \[ \] **SSL:** SSL certificate status in Azure or Cloudflare is active (green lock in browser).
4. \[ \] **Redirects:** Force HTTP-to-HTTPS redirect is active.
5. \[ \] **Caching:** The \_astro/ folder (where JS/CSS bundle files live) is set to cache long-term (immutable), while dynamic endpoints are bypassed.
