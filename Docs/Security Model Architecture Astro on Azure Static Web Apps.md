# **Security Model Architecture: Astro on Azure Static Web Apps**

## **1\. Executive Summary & Threat Model**

Transitioning from a dynamic, server-side content management system (e.g., WordPress running in Docker) to an Astro application hosted on Azure Static Web Apps (SWA) fundamentally shifts the platform's security posture.

By moving to a pre-rendered static asset architecture served via a globally distributed Content Delivery Network (CDN), the attack surface is reduced by orders of magnitude. Traditional host-level threats-such as operating system vulnerabilities, database injection attacks, and server-side script execution exploits-are virtually eliminated.

+-------------------------------------------------------------------+  
USER / BROWSER  
+-------------------------------------------------------------------+  
|  
HTTPS / TLS 1.3  
|  
v  
+-------------------------------------------------------------------+  
AZURE SWA GLOBAL CDN (EDGE SHIELD)  
\- Edge Security Headers (CSP, HSTS, X-Frame-Options)  
\- DDOS Protection & Automated SSL Certificate Management  
\- IP Filtering & Custom Domain Routing  
+------------------------------------------------------------------+  
/ \\  
/ \\  
v v  
+-----------------------------+ +------------------------------+  
| STATIC ASSETS (Astro SSG) | | SERVERLESS API ENDPOINTS |  
| - Pre-rendered HTML, CSS, JS| | - Azure Functions (Isolated) |  
| - Read-only Edge Storage | | - RBAC & Token Auth Validation|  
+-----------------------------+ +-------------------------------+  
<br/>

## **2\. Attack Surface Reduction ("No-Backend" Advantage)**

### **2.1 Decoupled Static Architecture**

- **Pre-rendering at Build Time:** Astro compiles site content, templates, and UI components into immutable static assets (HTML, CSS, JS, images) during CI/CD.
- **Elimination of Web Servers:** No dynamic application server (e.g., Apache, Nginx, PHP-FPM) listens on public network ports.
- **Database Abstraction:** There is no exposed SQL or NoSQL database connected to the public web interface, preventing SQL injection (SQLi) and direct database exposure.

### **2.2 Infrastructure Management & Offloading**

- **Managed OS & Runtime:** Microsoft manages the underlying infrastructure, operating system patching, runtime dependencies, and web server software.
- **Immutability:** Static files served at the edge are read-only. Unauthenticated remote code execution (RCE) cannot alter site files on the server.

### **2.3 Serverless Integration (Azure Functions)**

- When dynamic functionality (e.g., form submissions, external data retrieval, user search) is required, requests route to Azure Functions.
- Functions operate in isolated runtime containers with restricted permissions, enforcing stateless execution and explicit IAM roles.

## **3\. Access Control & Network Restrictions**

Azure Static Web Apps provides a built-in routing engine that enforces role-based access control (RBAC) and IP restrictions before requests reach application logic.

### **3.1 Authentication & Role-Based Access Control (RBAC)**

SWA integrates natively with identity providers including Microsoft Entra ID (formerly Azure Active Directory), GitHub, and custom OpenID Connect (OIDC) providers.

- **Built-in Roles:**
  - anonymous: Unauthenticated public visitors.
  - authenticated: Users authenticated through an active identity session.
- **Custom Roles:** Custom roles (e.g., admin, editor, employee) assigned via serverless functions or claim mappings.

### **3.2 Network Isolation & IP Filtering**

For internal tools, preview environments, or restricted portal sections, network-level access rules can be enforced directly at the edge layer (available on the SWA Standard SKU):

- **IP Allowlisting:** Restrict specific route segments or the entire application to designated Corporate IPv4/IPv6 CIDR blocks.
- **Private Endpoints:** Secure backend API endpoints so data traffic stays strictly within the Azure virtual network backbone.

## **4\. Edge HTTP Security Headers & Content Security Policy**

Injecting security headers at the CDN edge guarantees that every response delivered to client browsers enforces modern platform security controls.

### **4.1 Global Security Headers Specification**

| **Header**                    | **Value / Policy**                                   | **Defensive Function**                                                                                            |
| ----------------------------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| **Content-Security-Policy**   | _Detailed below_                                     | Restricts unauthorized script execution, style injection, and cross-origin resource loading (XSS mitigation).     |
| **Strict-Transport-Security** | max-age=31536000; includeSubDomains; preload         | Forces all connections over HTTPS and registers the domain for browser HSTS preload lists.                        |
| **X-Content-Type-Options**    | nosniff                                              | Blocks browsers from MIME-sniffing response payloads, preventing non-executable types from running as code.       |
| **X-Frame-Options**           | DENY                                                 | Prevents Clickjacking attacks by disallowing embedding within &lt;iframe&gt; or &lt;frame&gt; elements.           |
| **Referrer-Policy**           | strict-origin-when-cross-origin                      | Protects user privacy by stripping paths and query parameters from HTTP Referer headers on cross-origin requests. |
| **Permissions-Policy**        | camera=(), microphone=(), geolocation=(), payment=() | Disables access to sensitive hardware and browser APIs by default.                                                |
| **X-XSS-Protection**          | 1; mode=block                                        | Legacy protection filter for older browsers to stop reflected XSS attacks.                                        |

### **4.2 Content Security Policy (CSP) Directives Breakdown**

The Content Security Policy must balance strict enforcement with Astro's build output requirements:

Content-Security-Policy:  
default-src 'self';  
script-src 'self' 'unsafe-inline';  
style-src 'self' 'unsafe-inline';  
img-src 'self' data: https:;  
font-src 'self' data:;  
connect-src 'self' https://*.azurewebsites.net;  
object-src 'none';  
frame-ancestors 'none';  
base-uri 'self';  
form-action 'self';  
<br/>

#### **Policy Rules Rationale:**

1. **default-src 'self'**: Restricts all resource loads (scripts, styles, images, fetches) to the origin domain unless explicitly permitted.
2. **script-src 'self' 'unsafe-inline'**: Allows scripts hosted on the domain. Astro pre-compiles client-side hydration scripts; if inline scripts are generated without build-time hashes/nonces, 'unsafe-inline' is required.
3. **style-src 'self' 'unsafe-inline'**: Allows local stylesheets and inline CSS generated during Astro scoped component styling.
4. **img-src 'self' data: https:**: Permits local images, inline base64 image data URIs, and HTTPS-hosted media assets.
5. **connect-src 'self' https://\*.azurewebsites.net**: Restricts fetch and XMLHttpRequest calls to the local site and designated Azure API endpoints.
6. **object-src 'none'**: Disables legacy browser plugins such as Flash or Java Applets.
7. **frame-ancestors 'none'**: Complements X-Frame-Options: DENY to ensure the site cannot be framed by any external domain.
8. **base-uri 'self'**: Prevents injection of malicious &lt;base&gt; tags that attempt to hijack relative links.
9. **form-action 'self'**: Ensures HTML form submissions are sent exclusively to the origin application.

## **5\. Production Configuration (staticwebapp.config.json)**

Below is the complete configuration file for Azure Static Web Apps. Place this file in the root directory (or build source root) of the Astro project.

{  
"trailingSlash": "auto",  
"routes": \[  
{  
"route": "/admin/\*",  
"allowedRoles": \["admin"\]  
},  
{  
"route": "/internal/\*",  
"allowedRoles": \["authenticated"\]  
},  
{  
"route": "/api/private/\*",  
"allowedRoles": \["authenticated"\]  
},  
{  
"route": "/api/public/\*",  
"allowedRoles": \["anonymous"\]  
}  
\],  
"responseOverrides": {  
"401": {  
"redirect": "/.auth/login/aad",  
"statusCode": 302  
},  
"403": {  
"rewrite": "/403.html",  
"statusCode": 403  
},  
"404": {  
"rewrite": "/404.html",  
"statusCode": 404  
}  
},  
"globalHeaders": {  
"Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",  
"X-Content-Type-Options": "nosniff",  
"X-Frame-Options": "DENY",  
"X-XSS-Protection": "1; mode=block",  
"Referrer-Policy": "strict-origin-when-cross-origin",  
"Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",  
"Content-Security-Policy": "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https://*.azurewebsites.net; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self';"  
},  
"mimeTypes": {  
".webmanifest": "application/manifest+json"  
},  
"networking": {  
"allowedIpRanges": \[  
"0.0.0.0/0"  
\]  
}  
}  
<br/>

## **6\. Secure Deployment & Operations Checklist**

### **6.1 CI/CD & Repository Security**

- \[ \] **Secret Management:** Never commit API credentials, tokens, or connection strings into the codebase. Store deployment tokens in Azure DevOps Pipeline Secrets or GitHub Secrets.
- \[ \] **Automated Linting & Quality Control:** Enforce pre-commit hooks (Husky) with ESLint and Prettier to verify code quality before commits are created.
- \[ \] **Build Validation Policies:** Block unreviewed pull requests from merging into the primary branch (main).

### **6.2 Application Runtime Verification**

- \[ \] **Content Security Policy Validation:** Audit the CSP after major releases using browser developer tools or security evaluation tools (e.g., Google CSP Evaluator).
- \[ \] **HTTPS Enforcement:** Verify that custom domains automatically redirect HTTP traffic to HTTPS with an active TLS certificate managed by Azure.
- \[ \] **Error Handling Pages:** Confirm custom 403 (Forbidden) and 404 (Not Found) response overrides render gracefully without leaking internal stack traces or system metadata.
