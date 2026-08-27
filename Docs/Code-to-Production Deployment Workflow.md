**ASTRO ON AZURE**

Code-to-Production  
Deployment Workflow

Git branching, CI/CD triggers, staging, approvals, and production deployment in Azure DevOps

_Implementation guide for a three-page Astro website hosted on Azure Static Web Apps_

Prepared for project planning and implementation  
July 2026

# Document Purpose

This guide maps how source code moves from a developer's workstation through pull-request validation, staging, approval, and production. It provides a practical Azure DevOps design for a small Astro website while preserving production-grade controls and traceability.

**Recommended operating model:** Use short-lived feature branches, protect main with pull requests and build validation, build the Astro site once, deploy the same immutable artifact to staging, and promote it to production only after verification and approval.

## Contents

- 1\. Target Architecture
- 2\. Azure Resources and Environment Topology
- 3\. Git Branching Strategy
- 4\. Developer Workflow
- 5\. Branch Policies for main
- 6\. Pipeline Triggers
- 7\. Azure DevOps Environments
- 8\. Approvals and Checks
- 9\. Secrets and Deployment Tokens
- 10\. Repository Structure
- 11\. Reference Azure Pipelines YAML
- 12\. Validation and Testing
- 13\. Environment-Specific Configuration
- 14\. Release, Rollback, and Operations
- 15\. Implementation Checklist
- Appendix A. Source References

# 1\. Target Architecture

For a small Astro website, the recommended model is a lightweight trunk-based workflow. The main branch is the single long-lived integration branch and should remain deployable at all times. New work is performed in short-lived feature, fix, or hotfix branches and merged through pull requests.

Developer workstation  
| git push feature/\*  
v  
Azure Repos  
| Pull Request -> main  
v  
PR validation  
\- npm ci  
\- lint / Astro check / tests  
\- npm run build  
| approved PR + successful validation  
v  
Merge into main  
|  
v  
CI/CD pipeline  
\- Build Astro once  
\- Publish dist/ as an immutable artifact  
\- Deploy artifact to Staging  
\- Run smoke tests  
\- Wait for Production approval  
\- Deploy the same artifact to Production  
\- Run production smoke tests

**Core release principle:** Build once, deploy many. Staging and production should receive the same compiled dist/ artifact. This ensures that the item approved for production is exactly the item tested in staging.

# 2\. Azure Resources and Environment Topology

Create two separate Azure Static Web Apps resources. This gives staging and production independent URLs, deployment tokens, settings, permissions, and deployment histories.

| **Layer**                | **Staging**                              | **Production**                           |
| ------------------------ | ---------------------------------------- | ---------------------------------------- |
| Azure Static Web App     | swa-mywebsite-staging                    | swa-mywebsite-production                 |
| Azure DevOps environment | website-staging                          | website-production                       |
| Deployment behavior      | Automatic after merge to main            | After staging checks and manual approval |
| Domain                   | Azure-generated URL or staging subdomain | Public custom domain                     |
| Secret                   | SWA_STAGING_TOKEN                        | SWA_PRODUCTION_TOKEN                     |
| Primary purpose          | Verification and acceptance              | Public customer-facing website           |

Example Azure organization:

Azure subscription  
├── Resource Group: rg-website-staging  
│ └── Static Web App: swa-mywebsite-staging  
└── Resource Group: rg-website-production  
└── Static Web App: swa-mywebsite-production

Separate resource groups are optional, but they make it easier to apply distinct permissions, budgets, tags, resource locks, and lifecycle policies.

# 3\. Git Branching Strategy

Keep the branch model intentionally small:

main  
feature/\*  
fix/\*  
hotfix/\*

| **Branch** | **Purpose**                                    | **Typical lifetime** |
| ---------- | ---------------------------------------------- | -------------------- |
| main       | Protected, production-ready integration branch | Permanent            |
| feature/\* | New content or functionality                   | Hours to a few days  |
| fix/\*     | Normal defect correction                       | Hours to a few days  |
| hotfix/\*  | Urgent correction based on main                | As short as possible |

## Why a develop Branch Is Usually Unnecessary

A separate develop branch adds another merge boundary and is normally unnecessary for a three-page website. Staging already provides a controlled release buffer between main and production.

**Use develop only when necessary:** Consider a develop branch only if the team supports multiple future releases concurrently, has a long QA cycle, uses formal release freezes, or maintains several supported production versions.

# 4\. Developer Workflow

1. Update the local main branch.
2. Create a short-lived working branch.
3. Install dependencies and run the local Astro development server.
4. Run a production build locally.
5. Commit with a clear message and push the branch.
6. Open a pull request into main.
7. Address automated checks and reviewer comments.
8. Complete the PR only after all policies pass.

git checkout main  
git pull origin main  
git checkout -b feature/update-home-page  
<br/>npm ci  
npm run dev  
<br/>\# Before pushing  
npm run build  
npm run preview  
<br/>git add .  
git commit -m "feat: update home page content"  
git push -u origin feature/update-home-page

## Pull Request Description

- A short summary of the change
- A linked Azure Boards work item, where applicable
- Screenshots for visual changes
- Testing instructions
- Known risks or configuration changes

# 5\. Branch Policies for main

Configure policies under Repos > Branches > main > Branch policies. The goal is to prevent direct, unvalidated changes to the release branch.

| **Policy**                 | **Recommended setting**                     | **Reason**                                       |
| -------------------------- | ------------------------------------------- | ------------------------------------------------ |
| Pull requests              | Required                                    | Prevents normal direct pushes to main            |
| Minimum reviewers          | 1 for a small team; 1-2 for a larger team   | Introduces human review                          |
| Self-approval              | Disabled where practical                    | Preserves separation of duties                   |
| Reset votes on new changes | Enabled                                     | Requires reviewers to assess the latest revision |
| Linked work items          | Required or optional for a personal project | Improves traceability                            |
| Comment resolution         | Required                                    | Ensures feedback is addressed                    |
| Build validation           | Required and automatic                      | Blocks broken code from main                     |
| Merge type                 | Squash merge only                           | Keeps main history concise                       |
| Force push                 | Denied                                      | Protects auditability and history                |
| Bypass policies            | Denied for normal contributors              | Avoids uncontrolled releases                     |

# 6\. Pipeline Triggers

## Pull-Request Validation

A PR validation run should start when a pull request targets main and whenever new commits are pushed to the open PR. The validation pipeline installs exact dependencies, performs quality checks, and produces a test build. It must not deploy to production.

## Continuous Integration and Delivery

After the PR is merged, the resulting push to main starts the release pipeline. The pipeline builds the site, publishes the artifact, deploys staging, verifies staging, pauses for approval, and then deploys production.

trigger:  
branches:  
include:  
\- main  
paths:  
exclude:  
\- README.md  
\- docs/\*  
<br/>pr:  
branches:  
include:  
\- main

**Azure Repos note:** Use a required Build Validation branch policy for PR enforcement. Do not rely only on the YAML pr declaration for governance.

# 7\. Azure DevOps Environments

Create two logical environments under Pipelines > Environments:

website-staging  
website-production

An Azure DevOps environment is a governance and traceability object. It records deployments, commits, work items, and pipeline runs, and it can restrict which pipelines and users may deploy. It is distinct from the physical Azure Static Web Apps resource.

Azure DevOps environment: website-staging  
| deployment job  
v  
Azure resource: swa-mywebsite-staging

# 8\. Approvals and Checks

## Staging

- Deploy automatically after a successful main build.
- Allow deployment only from the designated pipeline.
- Apply branch control so releases originate from main.
- Use an exclusive lock if overlapping deployments are possible.
- Run automated smoke tests after deployment.

## Production

- Branch control: only main is permitted.
- Manual approval by the site owner, technical lead, or release manager.
- Exclusive lock: only one production deployment at a time.
- Optional business-hours restriction.
- Optional health or monitoring checks as the solution grows.

**Governance advantage:** Approvals and checks are configured on the environment or other protected Azure DevOps resources, not in the YAML file. A code change to the pipeline therefore cannot silently remove the production approval gate.

# 9\. Secrets and Deployment Tokens

Each Static Web Apps resource has its own deployment token. Store the tokens as protected secrets:

SWA_STAGING_TOKEN  
SWA_PRODUCTION_TOKEN

For a small project, create a Library Variable Group and mark both values as secret. Restrict the variable group to the required pipeline instead of enabling open access. For stronger production controls, store secrets in Azure Key Vault and link them through an Azure DevOps variable group.

## Never Store Tokens In

- Git history
- azure-pipelines.yml
- A committed .env file
- README or internal documentation
- Unprotected plain pipeline variables

# 10\. Repository Structure

/  
├── src/  
│ ├── components/  
│ ├── layouts/  
│ └── pages/  
├── public/  
├── tests/  
├── astro.config.mjs  
├── package.json  
├── package-lock.json  
├── staticwebapp.config.json  
├── azure-pipelines.yml  
└── README.md

A three-page Astro site commonly maps pages as follows:

src/pages/index.astro  
src/pages/about.astro  
src/pages/contact.astro

The normal build output is dist/. Azure Static Web Apps should deploy the contents of this folder.

# 11\. Reference Azure Pipelines YAML

The following reference pipeline validates pull requests and, for main, publishes one artifact, deploys staging, runs smoke tests, waits on the production environment approval, deploys the same artifact, and verifies production.

trigger:  
branches:  
include:  
\- main  
paths:  
exclude:  
\- README.md  
\- docs/\*  
<br/>pr:  
branches:  
include:  
\- main  
<br/>pool:  
vmImage: ubuntu-latest  
<br/>variables:  
nodeVersion: '22.x'  
artifactName: 'astro-site'  
stagingUrl: '<https://your-staging-site.azurestaticapps.net>'  
productionUrl: '<https://www.example.com>'  
<br/>stages:  
\- stage: Validate  
displayName: Validate and build Astro  
jobs:  
\- job: Build  
steps:  
\- checkout: self  
clean: true  
\- task: NodeTool@0  
inputs:  
versionSpec: \$(nodeVersion)  
\- script: npm ci  
displayName: Install dependencies  
\- script: npm run lint  
displayName: Run lint  
\- script: npm test  
displayName: Run tests  
\- script: npm run build  
displayName: Build Astro site

\- script: |  
test -d dist  
test -f dist/index.html  
displayName: Validate build output  
\- task: PublishPipelineArtifact@1  
condition: and(succeeded(), ne(variables\['Build.Reason'\], 'PullRequest'))  
inputs:  
targetPath: \$(System.DefaultWorkingDirectory)/dist  
artifact: \$(artifactName)  
publishLocation: pipeline  
<br/>\- stage: Deploy_Staging  
dependsOn: Validate  
condition: |  
and(  
succeeded(),  
ne(variables\['Build.Reason'\], 'PullRequest'),  
eq(variables\['Build.SourceBranch'\], 'refs/heads/main')  
)  
jobs:  
\- deployment: DeployStaging  
environment: website-staging  
strategy:  
runOnce:  
deploy:  
steps:  
\- checkout: none  
\- task: DownloadPipelineArtifact@2  
inputs:  
artifact: \$(artifactName)  
path: \$(Pipeline.Workspace)/\$(artifactName)  
\- task: AzureStaticWebApp@0  
inputs:  
app_location: \$(Pipeline.Workspace)/\$(artifactName)  
output_location: ''  
skip_app_build: true  
skip_api_build: true  
azure_static_web_apps_api_token: \$(SWA_STAGING_TOKEN)  
<br/>\- stage: Verify_Staging  
dependsOn: Deploy_Staging  
condition: succeeded()

jobs:  
\- job: SmokeTest  
steps:  
\- script: |  
curl --fail --silent --show-error --retry 5 --retry-delay 10 "\$(stagingUrl)/"  
curl --fail --silent --show-error --retry 5 --retry-delay 10 "\$(stagingUrl)/about/"  
curl --fail --silent --show-error --retry 5 --retry-delay 10 "\$(stagingUrl)/contact/"  
displayName: Check staging pages  
<br/>\- stage: Deploy_Production  
dependsOn: Verify_Staging  
condition: and(succeeded(), eq(variables\['Build.SourceBranch'\], 'refs/heads/main'))  
jobs:  
\- deployment: DeployProduction  
environment: website-production  
strategy:  
runOnce:  
deploy:  
steps:  
\- checkout: none  
\- task: DownloadPipelineArtifact@2  
inputs:  
artifact: \$(artifactName)  
path: \$(Pipeline.Workspace)/\$(artifactName)  
\- task: AzureStaticWebApp@0  
inputs:  
app_location: \$(Pipeline.Workspace)/\$(artifactName)  
output_location: ''  
skip_app_build: true  
skip_api_build: true  
azure_static_web_apps_api_token: \$(SWA_PRODUCTION_TOKEN)  
<br/>\- stage: Verify_Production  
dependsOn: Deploy_Production  
condition: succeeded()  
jobs:  
\- job: SmokeTest  
steps:  
\- script: |  
curl --fail --silent --show-error --retry 5 --retry-delay 10 "\$(productionUrl)/"  
curl --fail --silent --show-error --retry 5 --retry-delay 10 "\$(productionUrl)/about/"  
curl --fail --silent --show-error --retry 5 --retry-delay 10 "\$(productionUrl)/contact/"

displayName: Check production pages

# 12\. Validation and Testing

If the project does not yet include lint or test scripts, start with npm ci and npm run build, then add quality gates incrementally. Useful additions include Astro type/content checking, ESLint, formatting checks, unit tests, accessibility testing, broken-link checks, and Playwright end-to-end tests.

npm ci  
npx astro check  
npm run build

## Minimum Smoke Tests

- GET / returns HTTP 200
- GET /about/ returns HTTP 200
- GET /contact/ returns HTTP 200
- CSS and JavaScript assets load
- Expected page title is present
- sitemap and robots files are reachable, if used

# 13\. Environment-Specific Configuration

Astro normally embeds build-time public values into generated HTML and JavaScript. Therefore, one artifact can safely move through staging and production only when the build does not contain environment-specific values such as a staging API URL.

## Preferred Model

Use relative URLs and keep environment-specific or secret data out of the static build. If runtime configuration is required later, load a public config.json per environment. Never place secrets in browser-delivered JavaScript.

**Important:** If staging and production require different build-time values, separate builds may be necessary, but this weakens the build-once promotion model and should be used only when unavoidable.

# 14\. Release, Rollback, and Operations

The production release should be an auditable promotion of a verified artifact. Rollback should restore a previously successful artifact or create a git revert, rather than rewriting branch history.

## Production Release Sequence

1. Developer pushes a feature branch.
2. PR validation runs.
3. Reviewer approves and policies pass.
4. PR is squash-merged into main.
5. The pipeline builds and publishes dist/.
6. The artifact deploys automatically to staging.
7. Staging smoke tests pass.
8. An authorized approver reviews staging and approves production.
9. The same artifact deploys to production.
10. Production smoke tests pass and deployment history is retained.

## Rollback

- Redeploy the previous successful pipeline artifact when it is still retained.
- Otherwise, create git revert for the problematic commit and run the normal release flow.
- Do not use force push or history rewriting as a routine rollback mechanism.

# 15\. Implementation Checklist

Use the following checklist to set up the workflow in a controlled sequence.

- ☐ Create staging and production Static Web Apps resources.
- ☐ Create website-staging and website-production Azure DevOps environments.
- ☐ Store two deployment tokens as protected secrets.
- ☐ Commit azure-pipelines.yml to the repository.
- ☐ Configure required Build Validation on main.
- ☐ Configure reviewer, comment-resolution, and merge-type policies.
- ☐ Deny direct push, force push, and normal bypass permissions.
- ☐ Add production branch control, manual approval, and exclusive lock.
- ☐ Replace the example staging and production URLs.
- ☐ Run a feature-branch PR as an end-to-end test.
- ☐ Verify staging deployment and smoke tests.
- ☐ Approve production and verify the public site.
- ☐ Document rollback ownership and token rotation.

# Appendix A. Source References

The design is based on current Microsoft documentation available during preparation. URLs are included for implementation reference.

- **Azure Repos: Git branching guidance:** <https://learn.microsoft.com/azure/devops/repos/git/git-branching-guidance>
- **Azure Repos: Branch policies and settings:** <https://learn.microsoft.com/azure/devops/repos/git/branch-policies>
- **Azure Pipelines: Triggers:** <https://learn.microsoft.com/azure/devops/pipelines/build/triggers>
- **Azure Pipelines: Stages:** <https://learn.microsoft.com/azure/devops/pipelines/process/stages>
- **Azure Pipelines: Environments:** <https://learn.microsoft.com/azure/devops/pipelines/process/environments>
- **Azure Pipelines: Approvals and checks:** <https://learn.microsoft.com/azure/devops/pipelines/process/approvals>
- **Azure Static Web Apps: Build configuration:** <https://learn.microsoft.com/azure/static-web-apps/build-configuration>
- **AzureStaticWebApp@0 task reference:** <https://learn.microsoft.com/azure/devops/pipelines/tasks/reference/azure-static-web-app-v0>
- **Azure Static Web Apps hosting plans:** <https://learn.microsoft.com/azure/static-web-apps/plans>
