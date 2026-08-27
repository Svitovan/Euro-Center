# **Deployment Rollback & Disaster Recovery Protocol**

**Target Architecture:** Astro Framework on Azure Static Web Apps (SWA)

**Document Version:** 1.0

**Classification:** Operational Procedures & Infrastructure Standard

## **1\. Executive Summary**

Transitioning from a traditional dynamic CMS (such as WordPress on a VM) to an **Astro static architecture** on **Azure Static Web Apps (SWA)** fundamentally alters the Disaster Recovery (DR) and rollback profile:

- **No Database Schema Lock-in:** Astro pre-renders content into static HTML, CSS, and client JS bundles during the build phase. Rolling back does not require database migration rollbacks or table state restores.
- **Global Edge Distribution:** Content is distributed across Microsoft's global Anycast edge network. Localized datacenter compute failures do not take pre-cached static assets offline.
- **Stateless Operations:** System recovery centers on version-controlled source code (Git), cached build artifacts, and Infrastructure-as-Code (IaC) templates.

## **2\. Instant Rollback Strategies**

When a broken build, JavaScript runtime error, or CSS layout issue bypasses quality gates and reaches production, utilize one of the three recovery strategies below based on required speed and scenario.

+-----------------------------------+  
| Broken Production Deploy |  
+-----------------------------------+  
|  
+-------------------------+-------------------------+  
| |  
\[Strategy A: < 1 Min\] \[Strategy B: 2-3 Min\]  
Re-deploy Last Good Artifact Git Revert Commit on \`main\`  
| |  
Download \`dist/\` Artifact Run \`git revert HEAD\`  
Run \`swa deploy --env production\` Trigger Automated CI/CD Pipeline  
| |  
+-------------------------+-------------------------+  
|  
\[Site Restored to Health\]  
<br/>

### **Strategy A: Pre-built Artifact Deployment (Fastest - RTO < 1 Min)**

Rebuilding code from source during an active incident introduces risk and delay (compilation, dependency installation, linting). The fastest recovery path deploys the last known-good build artifact.

1. **Artifact Retention Policy:** Configure your CI/CD pipeline (Azure Pipelines or GitHub Actions) to archive and retain the built dist/ directory as a named artifact for every successful build on main (minimum 30 days retention).
2. **Execution Steps:**
   1. Identify the last successful pipeline run ID (e.g., Build #1042).
   2. Download the stored dist/ artifact from the pipeline storage.
   3. Target production directly using the Azure Static Web Apps CLI (swa):

swa deploy ./previous-dist-artifact \\  
\--env production \\  
\--deployment-token \$SWA_DEPLOYMENT_TOKEN  
<br/>

### **Strategy B: Git Revert Trigger (Standard - RTO 2-3 Min)**

If deploying via automated continuous integration triggers:

1. **Revert Commit:**

git checkout main  
git pull origin main  
git revert HEAD  
git push origin main  
<br/>

1. **Automated Pipeline Pipeline:**
   1. The push event triggers the standard Azure Pipeline (azure-pipelines.yml).
   2. Automated verification steps (Prettier, ESLint, TypeScript compilation) execute.
   3. Clean static assets are compiled and published to Azure Static Web Apps.

### **Strategy C: Preview Environment Validation & Traffic Switching**

Azure Static Web Apps utilizes **Preview Environments** (pull request or staging environments) rather than standard App Service slots:

- **Pre-Deployment Gate:** Every Pull Request builds into an isolated staging URL (https://<app-name>-preview-1.azurestaticapps.net) for QA testing before merging into main.
- **Origin Switching via Azure Front Door / Cloudflare:** If using an enterprise CDN layer in front of SWA, you can instantly modify origin routing parameters to point production traffic to a secondary staging instance while investigating a broken release on the primary origin.

## **3\. Disaster Recovery (DR) Protocol: Regional Outages**

While Azure Static Web Apps automatically serves static content via a global edge network, an entire Azure region outage affecting control planes or management endpoints requires a **Multi-Region Disaster Recovery Architecture**.

### **Architecture Overview**

\[ Global Users \]  
|  
\[ Azure Front Door \]  
(Health Probes / Anycast)  
|  
+------------------+-----------------+  
| (Primary) | (Secondary / DR)  
v v  
+------------------+ +------------------+  
| Azure SWA | | Azure SWA |  
| Region: W.Europe | | Region: N.Europe |  
+------------------+ +------------------+  
<br/>

### **Multi-Region Configuration Steps**

#### **1\. Dual-Region Provisioning**

Deploy two distinct SWA resources in geographically paired regions:

- **Primary Origin:** Azure Static Web App in _West Europe_ (app-primary.azurestaticapps.net)
- **Secondary Origin (DR):** Azure Static Web App in _North Europe_ (app-secondary.azurestaticapps.net)

#### **2\. Parallel CI/CD Deployment**

Update azure-pipelines.yml to deploy the identical Astro static build artifact to both origins on every merge to main:

jobs:  
\- job: BuildAstro  
steps:  
\- script: npm ci && npm run build  
displayName: 'Compile Astro Site'  
\- publish: \$(System.DefaultWorkingDirectory)/dist  
artifact: astro-dist  
<br/>\- job: DeployPrimary  
dependsOn: BuildAstro  
steps:  
\- download: current  
artifact: astro-dist  
\- task: AzureStaticWebApp@0  
inputs:  
app_location: '\$(Pipeline.Workspace)/astro-dist'  
output_location: ''  
azure_static_web_apps_api_token: \$(SWA_PRIMARY_TOKEN)  
<br/>\- job: DeploySecondary  
dependsOn: BuildAstro  
steps:  
\- download: current  
artifact: astro-dist  
\- task: AzureStaticWebApp@0  
inputs:  
app_location: '\$(Pipeline.Workspace)/astro-dist'  
output_location: ''  
azure_static_web_apps_api_token: \$(SWA_SECONDARY_TOKEN)  
<br/>

#### **3\. Automated Failover via Azure Front Door (AFD)**

1. **Origin Group Configuration:** Create an Origin Group in Front Door containing both SWA hostnames.
2. **Health Probe Settings:**
   1. **Path:** /
   2. **Protocol:** HTTPS
   3. **Interval:** 30 seconds
   4. **Probe Method:** HEAD / GET
3. **Failover Logic:** If the primary SWA instance fails 3 consecutive health probes, Front Door shifts traffic to the secondary SWA instance automatically in **< 30 seconds**.

## **4\. Backup & Infrastructure Protocols**

Because Astro is a pre-rendered static framework, conventional server and database backups are replaced with repository and infrastructure state management.

### **Source Code & Configuration**

- **Git Version Control:** Azure Repos / GitHub serves as the primary system of record. Every site commit, content update, and configuration change is immutable and versioned.
- **Routing & Security Policies:** Maintain staticwebapp.config.json (route rules, headers, HTTP redirects, access controls) in the root directory of the Astro project.

### **Infrastructure-as-Code (IaC) Restoration**

Store Bicep or Terraform templates within the application repository to automate full environment re-creation in the event of subscription-level issues or resource deletion:

// Example: Minimal SWA Provisioning Bicep Template  
resource staticWebApp 'Microsoft.Web/staticSites@2023-01-01' = {  
name: 'swa-astro-prod'  
location: 'westeurope'  
sku: {  
name: 'Standard'  
tier: 'Standard'  
}  
properties: {  
provider: 'Custom'  
}  
}  
<br/>

### **Serverless API & Backend Data Protection**

If serverless Functions (Azure Functions / /api) or backend databases (e.g., Azure Cosmos DB or Azure SQL) are integrated:

- **API Code:** Co-locate serverless function code inside the application monorepo (/api directory).
- **Database Backups:** Enable Point-in-Time Restore (PITR) and soft-delete features on managed database instances to ensure data recovery aligned with RTO/RPO targets.

## **5\. Operations Emergency Checklist Matrix**

| **Scenario**                           | **Root Cause**                                          | **Action / Mitigation Plan**                                                                                        | **Target RTO (Recovery Time)** | **Target RPO (Data Loss)**           |
| -------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ------------------------------ | ------------------------------------ |
| **Broken Deployment**                  | JS runtime bug, CSS breakdown, invalid route rules      | Trigger pipeline deployment using the last known-good pre-built artifact (dist/) or run git revert.                 | **< 1 minute**                 | **0** (No data lost)                 |
| **Azure Regional Outage**              | Primary datacenter power, cooling, or network isolation | Azure Front Door automatically reroutes active traffic to the secondary SWA origin.                                 | **< 30 seconds**               | **0** (Identical pre-rendered files) |
| **Accidental Infrastructure Deletion** | Operator error or resource group deletion               | Re-run Bicep/TerraformIaC scripts to re-provision SWA and AFD, then trigger CI/CD pipeline from main.               | **< 15 minutes**               | **0** (Code & config in Git)         |
| **DNS / Domain Name Service Failure**  | Registrar issue or external DNS degradation             | Shift DNS nameservers to secondary provider (e.g., Cloudflare Backup DNS) with pre-configured target CNAME records. | **< 5 minutes**                | **0**                                |
