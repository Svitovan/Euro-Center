**Architecture Diagram and Specification: Azure Static Web Apps (Astro Framework)**

**1\. Executive Summary**

This document presents the target architecture for a web application built with the **Astro Framework** and deployed to **Azure Static Web Apps (SWA)**.

The architecture follows the **Jamstack** (JavaScript, API, Markup) methodology, delivering maximum performance, zero server administration overhead, and enterprise-grade security (since no dynamic server or database is exposed on the public perimeter).

All source code control and automated CI/CD pipelines are fully integrated within the **Azure DevOps** ecosystem (**Azure Repos** & **Azure Pipelines**).

**2\. Architecture Diagram (Mermaid Diagram)**

**Go to** [**Link**](https://mermaid.live/edit#pako:eNqNletu40QUx19l5NWiXeG2dlI3l5UQrp0batNQZ7eCBlUT-9iZreMxM3a72W4_8B0JxCcuHxBvgcTb8ALwCJxxHOfSjUSkKDP2nN-cy_-cPGg-D0Bra2HM7_0ZFRkZuxMxSQh-ZD6NBE1nxO28IdcTjfz7-09_ERfuIObpHJKMfEI8ngsfiIMUMtG-WZmqj40m5WEQ-I4cHHz2YaJFLCM-n8_x54ikuZxNtA_kFM_a73MB5BJSLieT5EUPDxQblnGxeLkDPy1p_VzeLkif81uknbEkK2irk5AEavkkIGfguEVEf__6yz9__oD7I3wwYinELAHyYunKai9fkj23VxZjwaJIRfmBOMgt0vFlTmOWLVQsHU-5Rj4lIwFZxkDshuOUQGcG_i1JqZQQKJir8iIzwclpzuJAsZJ0TkSekKl6sMtxS46X0Yz5pAcJCFzxRME6CCswxBYZC6mfFYk-CpjMSMjj4KlfnZJXJGQJvYKpnaafG2RM5a3Cdh8QK2jiz7AEo0tSxDDRHjc53VXC8jjGqn6bA175BvMTVN71rgu3I5ZEiiPgjsE98WKe7fi0Yp1TlpDy4nMQEShKHykjwYPcV1zSSe6Y4IkS6wZlnyw6bq9TCv37H0kniAAVPhY0DDGXLlb6DsRiVwuv0eC1BIFOnwp-Lze13h-PR94q3qKeQ69SOq7Rxol5HoQxFbBbSnxdimJon3fwqB0zKhXF7roVpYvhZcTlXDnguMOidWI-pTGxk4VPZaYTzzvTietyj3gzBtuq2ZcL78pedsjP36kOWV5WygolQFADkrzoc5mpguEgAIHZiUE-7RZ0dxUJ9WdAzpmU6GyR3wtsHFbUv79p0lcGyoebi8tBbzC8riSt7nYwZDV-SmOMuD8-xxAdz9PJF_i1sX8yuSvmNdQeDa6VgBIaQVDG1s2TQjNFT6yjIXh2F7S5XvuI9APiXAy7AyVlWbh7D1Oapoc-T0IWHb6VvPDW8UY66QPFhpM6ueR5BvJ_1aTj3JxfDEuJ_vaHKowHfi5wzGAJLqYovjs6ZWrs7BZh08_DohhjiGEOmVCmZzxaKms0uhlsaBSrHDO_6FEySCSLZjgznoIxRyvqKo0V8uyid2MP7bOvxgNHgfE5KpPGC0yPJFdc3MqU-rA__OfPUXcLHLPR6okf44B0ISQB3KlXQEIWx-1nYIZWCLqal7fQfmbUms3ALLcH9yzIZu1a-k73ecwFvjatRmv66gnUZ36wSQ3DsA5GRQ2thm8Ye6lwYpmG8ZQKqPYtX5uhBa2KWm82oe7vpZpTC2ofocp7uuVqHazQqqCNqRnS2l7oMTWPm_5HoOBvxw9TWGc1qNfCWrgXOm2YvrmEboGJrZ9W9dq-kzi6q3f0rt7T--vs75x5reNA1NUoqTK5c2KtcL3UpL7sxipLOwal2PUthVbRv9J0LRIs0NqZyEHX5iDmVG21BwWZaNkM22eitXEZQEjzGCf8JHlEs5QmX3M-X1kKnkczrR3SWOIuT_E_D1xGsafXR1DzIByeJ5nWPrYKhNZ-0N5pbbNWO6xZTePkuNYwDLNl1XVtobUPTMM6bDTN5kmj1TRaVsOoP-ra--Ja47BVa5pm7cQ6Nmsts1E3H_8DovYppA) **to view diagram**

The diagram below illustrates traffic flow, the Azure Pipelines CI/CD pipeline, and the relationships between infrastructure components.

flowchart TD  
subgraph DEV \[" 💻 Development & Source Code "\]  
A\["Developer"\] -->|"git commit / push"| B\["Azure Repos\\n(Git Repository)"\]  
B -->|"Husky Hook / Lint"| B  
end  
<br/> subgraph CICD \[" ⚙️ CI/CD Pipeline (Azure Pipelines) "\]  
B -->|"Pipeline Trigger"| C\["Code Quality\\n(ESLint + Prettier)"\]  
C -->|"Check passed"| D\["Astro Build\\n(npm run build)"\]  
D -->|"Static Generation"| E\["Build Artifacts\\n(/dist folder)"\]  
E -->|"AzureStaticWebApp@0 Task"| F{"Branch / PR Check"}  
F -->|"Pull Request Validation"| G\["Staging / Preview Slot"\]  
F -->|"Main Branch Merge"| H\["Production Environment"\]  
end  
<br/> subgraph EDGE \[" 🌐 Edge & Traffic Delivery "\]  
U\["User / Browser"\] -->|"HTTPS Request"| DNS\["Azure DNS / Cloudflare"\]  
DNS -->|"CNAME / Alias"| AFD\["Azure Front Door / CDN\\n(Global Anycast, SSL, DDoS Shield)"\]  
end  
<br/> subgraph SWA \[" ☁️ Azure Static Web Apps (Hosting & Serverless) "\]  
AFD -->|"Cache Miss / Edge Origin"| H  
H --> SWA_ORIGIN\["Static Web Content Origin\\n(HTML, CSS, JS, Assets)"\]  
H --> SWA_API\["Managed Azure Functions\\n(Serverless API)"\]

        SWA_ORIGIN --- CONFIG\["staticwebapp.config.json\\n(CSP, Headers, Routes)"\]
    end

<br/> subgraph SEC_MON \[" 🛡️ Security & Observability "\]  
SWA_ORIGIN -.->|"Telemetry & Logs"| APP_INS\["Azure Application Insights"\]  
SWA_API -.->|"Function Logs"| LOG_ANALYTICS\["Log Analytics Workspace"\]  
end  
<br/> %% Styling  
classDef devStyle fill:#e1f5fe,stroke:#0288d1,stroke-width:2px,color:#01579b;  
classDef cicdStyle fill:#fff3e0,stroke:#f57c00,stroke-width:2px,color:#e65100;  
classDef edgeStyle fill:#e8f5e9,stroke:#388e3c,stroke-width:2px,color:#1b5e20;  
classDef swaStyle fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px,color:#4a148c;  
classDef secStyle fill:#ffebee,stroke:#d32f2f,stroke-width:2px,color:#b71c1c;  
<br/> class A,B devStyle;  
class C,D,E,F,G,H cicdStyle;  
class U,DNS,AFD edgeStyle;  
class SWA_ORIGIN,SWA_API,CONFIG swaStyle;  
class APP_INS,LOG_ANALYTICS secStyle;  
<br/>

**3\. Detailed Architecture Layer Description**

**3.1. Development & Automation Tier (Azure DevOps CI/CD)**

- **Development and Code Hygiene**:
- Local **Husky hooks** intercept commits to run **lint-staged** (Prettier code formatting and ESLint syntax checking).
- Version control is managed within an enterprise **Azure Repos** Git repository.
- **Build in Azure Pipelines (azure-pipelines.yml)**:
- Automated pipelines trigger on commits and Pull Requests.
- Tasks execute TypeScript validation, code formatting checks, and Astro static compilation (npm run build).
- Deployment is handled natively via the AzureStaticWebApp@0 pipeline task using a Deployment Token generated from Azure SWA.
- **Isolated Preview Environments**:
- Opening a Pull Request in Azure Repos automatically generates a temporary preview URL (Staging Slot) to validate changes before merging into main.

**3.2. Delivery & Edge Tier**

- **DNS & Routing**: Custom domain binding using Azure DNS or Cloudflare.
- **SSL/TLS Certificates**: Automatic, free management and rotation of enterprise SSL certificates.
- **CDN & Azure Front Door**:
- Global Anycast Content Delivery Network caching static assets at Edge Nodes worldwide for ultra-low latency.
- DDoS protection and perimeter security.

**3.3. Hosting & Logic Tier (Azure Static Web Apps)**

- **Static Content Origin**: Stores Astro static assets (dist/). Files are served instantly without server CPU/RAM consumption.
- **Integrated Managed API (Azure Functions)**:
- Serverless functions (Node.js / C# / Python) for dynamic workflows (form submission, CRM/database integrations).
- Automatic, seamless request routing to /api/\*.
- **Configuration File (staticwebapp.config.json)**:
- Custom routing rules and redirects (e.g., HTTP ➔ HTTPS).
- Security header definitions: **Content Security Policy (CSP)**, **X-Frame-Options**, and **Strict-Transport-Security (HSTS)**.

**3.4. Observability & Security Tier**

- **Reduced Attack Surface**: Unlike traditional CMS solutions (e.g., WordPress), there is no publicly exposed database or application server, eliminating SQL injection and script exploitation vectors.
- **Azure Application Insights**: Collects performance metrics, tracks client-side JavaScript errors, and provides 24/7 availability monitoring.

**4\. Disaster Recovery & Rollback Scenarios**

1. **Instant Rollback (< 1 min)**:

- If an issue is identified in production, the Azure Pipeline can redeploy a previous verified build artifact (dist/) directly without re-running the build steps.

1. **Multi-Region Failover**:

- In the event of an Azure datacenter outage, Azure Front Door automatically reroutes traffic to a secondary SWA instance in another region.
