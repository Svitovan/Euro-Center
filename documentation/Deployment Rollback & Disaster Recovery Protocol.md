# Deployment Rollback & Disaster Recovery Protocol

**Project:** Euro-Center website (`ec-astro-web`) — Astro Framework on Azure Static Web Apps (SWA)  
**Target Production Domain:** `https://www.euro-center.com` (currently served by legacy WordPress; DNS cutover to Azure Static Web Apps is pending final sign-off)  
**Active Verification Environment:** Azure Static Web Apps staging slot 7 (`https://gentle-forest-0542aab03.7.azurestaticapps.net/`)  
**Production SWA resource:** `gentle-forest-0542aab03`  
**Pipeline:** `azure-static-web-apps-gentle-forest-0542aab03.yml` (Azure DevOps, project `EC Website`, branch `master`)  
**Document Version:** 2.0  
**Classification:** Operational Procedures & Infrastructure Standard

## 1. Executive Summary

The Euro-Center website is a **pure static Astro build** (no server-side runtime, no database, no Azure Functions). This fundamentally alters the Disaster Recovery (DR) and rollback profile compared to a traditional dynamic CMS:

- **No Database Schema Lock-in:** Astro pre-renders content into static HTML, CSS, and client JS bundles during the build phase. Rolling back does not require database migration rollbacks or table state restores. Dynamic content sources are Git-versioned Markdown (`src/content/news/`), JSON (`src/data/vacancies.json`, `public/map/offices-structured.json`), and third-party SaaS (Genesys Cloud, Microsoft Forms). Client-side claim notification forms (`/new-claim-form/`, `/new-claim-form-th/`) are intentionally gated (`action="#"`, submit button disabled) with fallback contact info to prevent unverified transmission of health/travel data.
- **Global Edge Distribution:** Content is distributed across Microsoft's global Anycast edge network. Localized datacenter compute failures do not take pre-cached static assets offline.
- **Stateless Operations:** System recovery centers on version-controlled source code (Azure Repos `EC Website`), cached build artifacts (`dist/`), and Infrastructure-as-Code (IaC) templates.
- **Third-party isolation:** Chat (Genesys Cloud / TrueEngage) and forms (Microsoft Forms) failures are SaaS-side incidents — mitigation is provider status escalation, not site rollback. Their endpoints and required CSP entries are documented in the _Security Model Architecture_ document.

## 2. Instant Rollback Strategies

When a broken build, JavaScript runtime error, CSS layout issue, or faulty `staticwebapp.config.json` change bypasses quality gates and reaches production, use one of the three recovery strategies below based on required speed and scenario.

```
+---------------------------+
|  Broken Production Deploy |
+---------------------------+
            |
    +-------+---------------------------+
    |                                   |
[Strategy A: < 1 min]          [Strategy B: 2-3 min]
Redeploy last good dist/       git revert commit on master
artifact via swa CLI           -> triggers azure-static-web-
                                  apps-gentle-forest-0542aab03.yml
    |                                   |
    +---------------+-------------------+
                    |
        [Site Restored to Health]
```

### Strategy A: Pre-built Artifact Deployment (Fastest — RTO < 1 Min)

Rebuilding code from source during an active incident introduces risk and delay (compilation, dependency installation, linting). The fastest recovery path deploys the last known-good build artifact.

1. **Artifact Retention Policy:** configure the pipeline to archive the built `dist/` directory as a named artifact (`astro-site`) for every successful build on `master` (minimum 30 days retention). The reference pipeline in the _Code-to-Production Deployment Workflow_ document (§11, `PublishPipelineArtifact@1`) implements this.
2. **Execution Steps:**
   1. Identify the last successful pipeline run ID in Azure DevOps (project `EC Website`).
   2. Download the stored `dist/` artifact from the pipeline storage.
   3. Target production directly using the Azure Static Web Apps CLI:

```sh
swa deploy ./previous-dist-artifact \
  --env production \
  --deployment-token "$AZURE_STATIC_WEB_APPS_API_TOKEN_GENTLE_FOREST_0542AAB03"
```

The deployment token is available from the Azure DevOps variable group `Azure-Static-Web-Apps-gentle-forest-0542aab03-variable-group` or from the SWA resource in the Azure Portal. **Never** commit the token to Git or documentation.

### Strategy B: Git Revert Trigger (Standard — RTO 2-3 Min)

If deploying via the automated CI trigger:

1. **Revert commit:**

```sh
git checkout master
git pull origin master
git revert HEAD
git push origin master
```

2. **Automated Pipeline:**
   1. The push event triggers `azure-static-web-apps-gentle-forest-0542aab03.yml` (trigger: `master`).
   2. Automated CI quality and security gates run in sequence (`npm ci`, `npm run lint`, `npm run check`, `npm test`, `npm audit --audit-level=high`).
   3. The pipeline verifies generated static distribution assets in `dist/` (`index.html`, `404.html`, `staticwebapp.config.json`, `sitemap-index.xml`).
   4. `AzureStaticWebApp@0` publishes the verified `dist/` artifact (`app_location: "/dist"`, `skip_app_build: true`, `production_branch: "master"`).

### Strategy C: Preview Environment Validation & Traffic Switching

Azure Static Web Apps uses **preview environments** (pull-request/staging builds) rather than App Service slots:

- **Pre-Deployment Gate:** every PR build produces an isolated staging URL for QA before merging into `master` — use this to validate CSP-sensitive pages (`/chat-*`, `/nps-*`) and the interactive map before release.
- **Origin Switching via Azure Front Door / Cloudflare:** if an enterprise CDN layer fronts the SWA, production traffic can be switched to a secondary staging instance while investigating a broken release on the primary origin (see the _Define DNS & routing strategy_ document).

**Config-file-specific note:** errors in `public/staticwebapp.config.json` (bad CSP breaking the Genesys/Forms widgets, misconfigured response overrides) are the most likely production incident for this site. Note that `navigationFallback` was intentionally removed under H05 remediation to prevent soft-404 code 200 responses. Verify changes in a preview URL first; roll back by reverting the commit (Strategy B) since header and routing changes take effect immediately on deploy.

## 3. Disaster Recovery (DR) Protocol: Regional Outages

While Azure Static Web Apps automatically serves static content via a global edge network, an entire Azure region outage affecting control planes or management endpoints requires a **Multi-Region Disaster Recovery Architecture**.

### Architecture Overview

```
        [ Global Users ]
               |
      [ Azure Front Door ]
      (Health Probes / Anycast)
               |
   +-----------+-----------+
   | (Primary)             | (Secondary / DR)
   v                       v
+-------------------+  +-------------------+
| Azure SWA         |  | Azure SWA         |
| gentle-forest-    |  | swa-eurocenter-   |
| 0542aab03         |  | dr                |
| (W. Europe)       |  | (N. Europe)       |
+-------------------+  +-------------------+
```

### Multi-Region Configuration Steps

#### 1. Dual-Region Provisioning

Deploy two distinct SWA resources in geographically paired regions:

- **Primary Origin:** existing `gentle-forest-0542aab03` (https://gentle-forest-0542aab03.azurestaticapps.net, custom domain `www.euro-center.com`)
- **Secondary Origin (DR):** `swa-eurocenter-dr` in a paired region (e.g., North Europe if the primary is West Europe)

#### 2. Parallel CI/CD Deployment

Update the pipeline to deploy the identical Astro build artifact to both origins on every merge to `master`:

```yaml
jobs:
  - job: BuildAstro
    steps:
      - script: npm ci && npm run build
        displayName: "Compile Astro Site"
      - publish: $(System.DefaultWorkingDirectory)/dist
        artifact: astro-dist

  - job: DeployPrimary
    dependsOn: BuildAstro
    steps:
      - download: current
        artifact: astro-dist
      - task: AzureStaticWebApp@0
        inputs:
          app_location: "$(Pipeline.Workspace)/astro-dist"
          output_location: ""
          skip_app_build: true
          skip_api_build: true
          azure_static_web_apps_api_token: $(AZURE_STATIC_WEB_APPS_API_TOKEN_GENTLE_FOREST_0542AAB03)

  - job: DeploySecondary
    dependsOn: BuildAstro
    steps:
      - download: current
        artifact: astro-dist
      - task: AzureStaticWebApp@0
        inputs:
          app_location: "$(Pipeline.Workspace)/astro-dist"
          output_location: ""
          skip_app_build: true
          skip_api_build: true
          azure_static_web_apps_api_token: $(SWA_SECONDARY_TOKEN)
```

Store `SWA_SECONDARY_TOKEN` as a protected secret alongside the production token.

#### 3. Automated Failover via Azure Front Door (AFD)

1. **Origin Group Configuration:** create an Origin Group in Front Door containing both SWA hostnames.
2. **Health Probe Settings:**
   - **Path:** `/` (optionally also `/map/offices-structured.json` to validate runtime data availability)
   - **Protocol:** HTTPS
   - **Interval:** 30 seconds
   - **Probe Method:** HEAD / GET
3. **Failover Logic:** if the primary SWA instance fails 3 consecutive health probes, Front Door shifts traffic to the secondary SWA instance automatically in **< 30 seconds**.

## 4. Backup & Infrastructure Protocols

Because Astro is a pre-rendered static framework, conventional server and database backups are replaced with repository and infrastructure state management.

### Source Code & Configuration

- **Git Version Control:** Azure DevOps Repos (`euro-center/EC Website`) is the primary system of record. Every site commit, content update, and configuration change is immutable and versioned.
- **Content sources of truth:** news articles in `src/content/news/*.md`, vacancies in `src/data/vacancies.json`, office data in `public/map/offices-structured.json` (plus `map-paths.json`, `countries.json`) — all Git-versioned; restoring the repository restores all content.
- **Routing & Security Policies:** maintain `public/staticwebapp.config.json` (CSP, cache rules, navigation fallback) in the project — no header configuration lives only in the portal.

### Infrastructure-as-Code (IaC) Restoration

Store Bicep or Terraform templates within the application repository to automate full environment re-creation in the event of subscription-level issues or resource deletion:

```bicep
// Minimal SWA provisioning matching the current production resource
resource staticWebApp 'Microsoft.Web/staticSites@2023-01-01' = {
  name: 'gentle-forest-0542aab03'
  location: 'westeurope'
  sku: {
    name: 'Standard'
    tier: 'Standard'
  }
  properties: {
    provider: 'Custom'   // Azure DevOps
  }
}
```

Re-provisioning must also restore: the `www.euro-center.com` custom domain binding, the variable group secrets (deployment tokens must be regenerated after re-creation), and the pipeline variable-group linkage.

### Third-Party Service Dependencies

The site's dynamic features are external SaaS and are not backed up by this repository:

- **Genesys Cloud / TrueEngage (chat):** configuration lives in the Genesys/TrueEngage tenants. Ensure provider-side admin access and export of routing/deployment settings.
- **Microsoft Forms (NPS, holidays, staff form):** responses live in the Microsoft 365 tenant; export responses periodically if they carry business value.
- **Google Tag Manager / GA4 (nps pages):** container and analytics data live in the Google accounts — maintain owner access records.

## 5. Operations Emergency Checklist Matrix

| **Scenario**                           | **Root Cause**                                                          | **Action / Mitigation Plan**                                                                                                                   | **Target RTO**    | **Target RPO**                       |
| -------------------------------------- | ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- | ------------------------------------ |
| **Broken Deployment**                  | JS runtime bug, CSS breakdown, invalid `staticwebapp.config.json` rules | Redeploy last known-good `dist/` artifact (Strategy A) or `git revert` on `master` (Strategy B)                                                | **< 1–3 minutes** | **0** (No data lost)                 |
| **Chat / Forms Outage**                | Genesys Cloud, TrueEngage, or Microsoft Forms SaaS incident             | Escalate with provider; if prolonged, temporarily hide chat entry points via a content commit + normal release                                 | **Provider SLA**  | **N/A** (third-party data)           |
| **Map Data Corruption**                | Bad `offices-structured.json` merge                                     | `git revert` the data commit; JSON is fetched at runtime with 1-hour cache                                                                     | **< 3 minutes**   | **0**                                |
| **Azure Regional Outage**              | Primary datacenter power, cooling, or network isolation                 | Azure Front Door automatically reroutes active traffic to the secondary SWA origin (requires §3 setup)                                         | **< 30 seconds**  | **0** (Identical pre-rendered files) |
| **Accidental Infrastructure Deletion** | Operator error or resource group deletion                               | Re-run Bicep/Terraform IaC to re-provision SWA (and AFD), rebind domain, regenerate deployment tokens, then trigger the pipeline from `master` | **< 15 minutes**  | **0** (Code & config in Git)         |
| **DNS / Domain Name Service Failure**  | Registrar issue or external DNS degradation                             | Shift DNS nameservers to secondary provider (e.g., Cloudflare Backup DNS) with pre-configured target CNAME records                             | **< 5 minutes**   | **0**                                |
| **Deployment Token Compromise**        | Leaked `AZURE_STATIC_WEB_APPS_API_TOKEN_*`                              | Regenerate the token in the SWA resource, update the variable group secret, audit recent deployments                                           | **< 10 minutes**  | **0**                                |
