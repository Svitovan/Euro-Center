# Euro-Center Web (Astro on Azure)

## Code-to-Production Deployment Workflow

Git branching, CI/CD triggers, staging, approvals, and production deployment in Azure DevOps

_Implementation guide for the Euro-Center website (`ec-astro-web`) hosted on Azure Static Web Apps_

**Current state (as implemented):** Azure Repos project **`EC Website`**, branch **`master`**, pipeline `azure-static-web-apps-gentle-forest-0542aab03.yml`.

- **Target Production Host:** `https://www.euro-center.com` (currently served by legacy WordPress; DNS cutover to Azure Static Web Apps is scheduled upon final release sign-off).
- **Active Pre-Production Staging:** Azure Static Web Apps staging slot 7 (`https://gentle-forest-0542aab03.7.azurestaticapps.net/`).
- **Pipeline Implementation:** Enforces Node 22.x, clean `npm ci`, ESLint, `astro check`, regression test suite (`npm test`), and security audit (`npm audit --audit-level=high`). Builds once to `dist/`, validates emitted distribution artifacts, and deploys using `app_location: "/dist"`, `skip_app_build: true`, `skip_api_build: true`, and explicit `production_branch: "master"`.

# Document Purpose

This guide maps how source code moves from a developer's workstation through pull-request validation, staging, approval, and production. It provides a practical Azure DevOps design for the Euro-Center Astro website while preserving production-grade controls and traceability.

**Recommended operating model:** Use short-lived feature branches, protect `master` with pull requests and build validation, build the Astro site once, deploy the same immutable artifact to staging, and promote it to production only after verification and approval.

## Contents

- 1. Target Architecture
- 2. Azure Resources and Environment Topology
- 3. Git Branching Strategy
- 4. Developer Workflow
- 5. Branch Policies for master
- 6. Pipeline Triggers
- 7. Azure DevOps Environments
- 8. Approvals and Checks
- 9. Secrets and Deployment Tokens
- 10. Repository Structure
- 11. Reference Azure Pipelines YAML
- 12. Validation and Testing
- 13. Environment-Specific Configuration
- 14. Release, Rollback, and Operations
- 15. Implementation Checklist
- Appendix A. Source References

# 1. Target Architecture

For this site, the recommended model is a lightweight trunk-based workflow. The `master` branch is the single long-lived integration branch and should remain deployable at all times. New work is performed in short-lived feature, fix, or hotfix branches and merged through pull requests.

```
Developer workstation
|  git push feature/*
v
Azure Repos (euro-center / EC Website)
|  Pull Request -> master
v
PR validation
- npm ci
- npm run lint (ESLint, eslint-plugin-astro)
- npm run check (astro check / TypeScript)
- npm run build
| approved PR + successful validation
v
Merge into master
|
v
CI/CD pipeline
- Build Astro once
- Publish dist/ as an immutable artifact
- Deploy artifact to Staging
- Run smoke tests
- Wait for Production approval
- Deploy the same artifact to Production
- Run production smoke tests
```

**Core release principle:** Build once, deploy many. Staging and production should receive the same compiled `dist/` artifact. This ensures that the item approved for production is exactly the item tested in staging.

> **Current Pipeline Implementation & Multi-Environment Target:**
>
> - **Implemented in Repository (Task H07 remediation):** The existing pipeline (`azure-static-web-apps-gentle-forest-0542aab03.yml`) already implements the "build once" paradigm in CI: clean installation (`npm ci`), comprehensive code and security gates (`npm run lint`, `npm run check`, `npm test`, `npm audit --audit-level=high`), artifact integrity validation on `dist/`, and deployment via `AzureStaticWebApp@0` with `app_location: "/dist"`, `skip_app_build: true`, `skip_api_build: true`, and explicit `production_branch: "master"`.
> - **Target Multi-Environment Gap:** The current repository targets a single Azure SWA resource (`gentle-forest-0542aab03`), with isolated preview environments generated per pull-request/slot (such as staging slot 7). Sections 7–8 and the multi-stage reference YAML in section 11 describe the advanced enterprise state utilizing two physically separate Azure Static Web App resources (`swa-eurocenter-staging` vs `gentle-forest-0542aab03`) decoupled with Azure DevOps environment approval gates.

# 2. Azure Resources and Environment Topology

The target model uses two separate Azure Static Web Apps resources, giving staging and production independent URLs, deployment tokens, settings, permissions, and deployment histories.

| **Layer**                | **Pre-Production Staging (active)**             | **Target Production (current SWA resource)**              |
| ------------------------ | ----------------------------------------------- | --------------------------------------------------------- |
| Azure Static Web App     | `gentle-forest-0542aab03` (Slot 7)              | `gentle-forest-0542aab03` (Production slot)               |
| Azure DevOps environment | Active verification slot                        | Target production release                                 |
| Deployment behavior      | Automated CI/CD via Azure Pipelines             | Automated on `master` branch with quality gates           |
| Domain                   | `gentle-forest-0542aab03.7.azurestaticapps.net` | `www.euro-center.com` (pending DNS cutover from WP)       |
| Secret                   | Variable group reference                        | `AZURE_STATIC_WEB_APPS_API_TOKEN_GENTLE_FOREST_0542AAB03` |
| Primary purpose          | Pre-production edge verification & QA           | Public customer-facing website                            |

Example Azure topology:

```
Azure subscription
├── Resource Group: rg-eurocenter-staging
│   └── Static Web App: swa-eurocenter-staging
└── Resource Group: rg-eurocenter-prod
    └── Static Web App: gentle-forest-0542aab03 (www.euro-center.com)
```

Separate resource groups are optional, but they make it easier to apply distinct permissions, budgets, tags, resource locks, and lifecycle policies.

# 3. Git Branching Strategy

Keep the branch model intentionally small (matching the existing repo conventions on `master`):

```
master
feature/*
fix/*
hotfix/*
```

| **Branch**  | **Purpose**                                    | **Typical lifetime** |
| ----------- | ---------------------------------------------- | -------------------- |
| `master`    | Protected, production-ready integration branch | Permanent            |
| `feature/*` | New content or functionality                   | Hours to a few days  |
| `fix/*`     | Normal defect correction                       | Hours to a few days  |
| `hotfix/*`  | Urgent correction based on `master`            | As short as possible |

## Why a develop Branch Is Usually Unnecessary

A separate `develop` branch adds another merge boundary and is normally unnecessary for this site. Staging already provides a controlled release buffer between `master` and production.

**Use develop only when necessary:** Consider a `develop` branch only if the team supports multiple future releases concurrently, has a long QA cycle, uses formal release freezes, or maintains several supported production versions.

# 4. Developer Workflow

1. Update the local `master` branch.
2. Create a short-lived working branch.
3. Install dependencies and run the local Astro development server.
4. Run local quality checks (`npm run lint`, `npm run check`, `npm run build`, `npm run preview`).
5. Commit with a clear message (Husky executes `lint-staged`: Prettier + ESLint fix) and push.
6. Open a pull request into `master`.
7. Address automated checks and reviewer comments.
8. Complete the PR only after all policies pass.

```sh
git checkout master
git pull origin master
git checkout -b feature/update-services

npm ci
npm run dev

# Pre-push validation
npm run lint
npm run check
npm run build
npm run preview

git add .
git commit -m "feat: update services description"
git push -u origin feature/update-services
```

## Pull Request Description

- A short summary of the change
- A linked Azure Boards work item, where applicable
- Screenshots for visual changes
- Testing instructions (including verification of any map, chat, or form changes)
- Known risks or CSP/header modifications in `public/staticwebapp.config.json`

# 5. Branch Policies for master

Configure policies under **Repos > Branches > master > Branch policies**. The goal is to prevent direct, unvalidated changes to the release branch.

| **Policy**                 | **Recommended setting**                   | **Reason**                                       |
| -------------------------- | ----------------------------------------- | ------------------------------------------------ |
| Pull requests              | Required                                  | Prevents normal direct pushes to `master`        |
| Minimum reviewers          | 1 for a small team; 1-2 for a larger team | Introduces human review                          |
| Self-approval              | Disabled where practical                  | Preserves separation of duties                   |
| Reset votes on new changes | Enabled                                   | Requires reviewers to assess the latest revision |
| Linked work items          | Required or optional                      | Improves traceability                            |
| Comment resolution         | Required                                  | Ensures feedback is addressed                    |
| Build validation           | Required and automatic                    | Blocks broken code from `master`                 |
| Merge type                 | Squash merge only                         | Keeps `master` history concise and linear        |
| Force push                 | Denied                                    | Protects auditability and history                |
| Bypass policies            | Denied for normal contributors            | Avoids uncontrolled releases                     |

# 6. Pipeline Triggers

## Pull-Request Validation

A PR validation run should start when a pull request targets `master` and whenever new commits are pushed to the open PR. The validation pipeline installs exact dependencies (`npm ci`), runs ESLint and `astro check`, and produces a test build. It must not deploy to production.

## Continuous Integration and Delivery

After the PR is merged, the resulting push to `master` starts the release pipeline. The pipeline builds the site, publishes the artifact, deploys staging, verifies staging, pauses for approval, and then deploys production.

```yaml
trigger:
  branches:
    include:
      - master
  paths:
    exclude:
      - README.md
      - documentation/*
      - add/*

pr:
  branches:
    include:
      - master
  paths:
    exclude:
      - README.md
      - documentation/*
      - add/*
```

**Azure Repos note:** Use a required **Build Validation** branch policy for PR enforcement. Do not rely only on the YAML `pr` declaration for governance.

# 7. Azure DevOps Environments

Create two logical environments under **Pipelines > Environments**:

```
website-staging
website-production
```

An Azure DevOps environment is a governance and traceability object. It records deployments, commits, work items, and pipeline runs, and it can restrict which pipelines and users may deploy. It is distinct from the physical Azure Static Web Apps resource.

```
Azure DevOps environment: website-staging
|  deployment job
v
Azure resource: swa-eurocenter-staging
```

# 8. Approvals and Checks

## Staging

- Deploy automatically after a successful `master` build.
- Allow deployment only from the designated pipeline.
- Apply branch control so releases originate from `master`.
- Use an exclusive lock if overlapping deployments are possible.
- Run automated smoke tests after deployment (see section 12).

## Production

- Branch control: only `master` is permitted.
- Manual approval by the site owner, technical lead, or release manager.
- Exclusive lock: only one production deployment at a time.
- Optional business-hours restriction.
- Optional health or monitoring checks as the solution grows.

**Governance advantage:** Approvals and checks are configured on the environment or other protected Azure DevOps resources, not in the YAML file. A code change to the pipeline therefore cannot silently remove the production approval gate.

# 9. Secrets and Deployment Tokens

Each Static Web Apps resource has its own deployment token. Store the tokens as protected secrets:

```
SWA_STAGING_TOKEN
AZURE_STATIC_WEB_APPS_API_TOKEN_GENTLE_FOREST_0542AAB03   (production)
```

The production token is already stored as a secret in the Azure DevOps **variable group** `Azure-Static-Web-Apps-gentle-forest-0542aab03-variable-group`, referenced by the existing pipeline. Restrict the variable group to the required pipeline instead of enabling open access. For stronger production controls, store secrets in Azure Key Vault and link them through an Azure DevOps variable group.

## Never Store Tokens In

- Git history
- `azure-static-web-apps-*.yml`
- A committed `.env` file
- README or internal documentation
- Unprotected plain pipeline variables

# 10. Repository Structure

The actual repository layout this workflow operates on:

```
/
├── src/
│   ├── assets/            # Images/SVGs processed by Astro
│   ├── components/        # Header, Footer, HeroSlider, InteractiveMap, ...
│   ├── content/news/      # News content collection (Markdown)
│   ├── data/              # vacancies.json, country-dial-codes.json
│   ├── layouts/           # Layout.astro (SEO & OpenGraph)
│   ├── pages/             # index, about, services, news, career, brochures,
│   │                      # help, privacy, holidays, staff-form, chat-*, nps-*,
│   │                      # new-claim-form, new-claim-form-th, 404
│   ├── scripts/           # mobile-nav.js, home-interactive.js, claim-form.js
│   └── styles/            # styles.css + modules/
├── public/
│   ├── map/               # Interactive office map (JSON = single source of truth)
│   ├── video/  docs/  news/  fonts/  images/
│   ├── robots.txt
│   └── staticwebapp.config.json
├── add/                   # Working notes / form snippets (excluded from pipelines)
├── documentation/         # Architecture & operational documentation (excluded from pipeline triggers)
├── astro.config.mjs       # site: https://www.euro-center.com + sitemap integration
├── eslint.config.mjs
├── azure-static-web-apps-gentle-forest-0542aab03.yml
├── package.json           # scripts: dev, build, preview, lint, format, check, test
└── package-lock.json
```

The normal build output is `dist/`. Azure Static Web Apps should deploy the contents of this folder. `public/staticwebapp.config.json` is copied into `dist/` automatically at build time.

# 11. Reference Azure Pipelines YAML

The following reference pipeline (target state) validates pull requests and, for `master`, publishes one artifact, deploys staging, runs smoke tests, waits on the production environment approval, deploys the same artifact, and verifies production. It supersedes the current single `build_and_deploy_job` in `azure-static-web-apps-gentle-forest-0542aab03.yml` once the staging SWA exists.

```yaml
trigger:
  branches:
    include:
      - master
  paths:
    exclude:
      - README.md
      - documentation/*
      - add/*

pr:
  branches:
    include:
      - master

pool:
  vmImage: ubuntu-latest

variables:
  nodeVersion: "22.x"
  artifactName: "astro-site"
  stagingUrl: "https://swa-eurocenter-staging.azurestaticapps.net"
  productionUrl: "https://www.euro-center.com"

stages:
  - stage: Validate
    displayName: Validate and build Astro
    jobs:
      - job: Build
        steps:
          - checkout: self
            clean: true
          - task: NodeTool@0
            inputs:
              versionSpec: $(nodeVersion)
          - script: npm ci
            displayName: Install dependencies
          - script: npm run lint
            displayName: Run ESLint
          - script: npm run check
            displayName: Run astro check
          - script: npm run build
            displayName: Build Astro site
          - script: |
              test -d dist
              test -f dist/index.html
              test -f dist/staticwebapp.config.json
              test -f dist/sitemap-index.xml
            displayName: Validate build output
          - task: PublishPipelineArtifact@1
            condition: and(succeeded(), ne(variables['Build.Reason'], 'PullRequest'))
            inputs:
              targetPath: $(System.DefaultWorkingDirectory)/dist
              artifact: $(artifactName)
              publishLocation: pipeline

  - stage: Deploy_Staging
    dependsOn: Validate
    condition: |
      and(
        succeeded(),
        ne(variables['Build.Reason'], 'PullRequest'),
        eq(variables['Build.SourceBranch'], 'refs/heads/master')
      )
    jobs:
      - deployment: DeployStaging
        environment: website-staging
        strategy:
          runOnce:
            deploy:
              steps:
                - checkout: none
                - task: DownloadPipelineArtifact@2
                  inputs:
                    artifact: $(artifactName)
                    path: $(Pipeline.Workspace)/$(artifactName)
                - task: AzureStaticWebApp@0
                  inputs:
                    app_location: $(Pipeline.Workspace)/$(artifactName)
                    output_location: ""
                    skip_app_build: true
                    skip_api_build: true
                    azure_static_web_apps_api_token: $(SWA_STAGING_TOKEN)

  - stage: Verify_Staging
    dependsOn: Deploy_Staging
    condition: succeeded()
    jobs:
      - job: SmokeTest
        steps:
          - script: |
              curl --fail --silent --show-error --retry 5 --retry-delay 10 "$(stagingUrl)/"
              curl --fail --silent --show-error --retry 5 --retry-delay 10 "$(stagingUrl)/about/"
              curl --fail --silent --show-error --retry 5 --retry-delay 10 "$(stagingUrl)/services/"
              curl --fail --silent --show-error --retry 5 --retry-delay 10 "$(stagingUrl)/news/"
              curl --fail --silent --show-error --retry 5 --retry-delay 10 "$(stagingUrl)/map/offices-structured.json"
            displayName: Check staging pages

  - stage: Deploy_Production
    dependsOn: Verify_Staging
    condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/master'))
    jobs:
      - deployment: DeployProduction
        environment: website-production
        strategy:
          runOnce:
            deploy:
              steps:
                - checkout: none
                - task: DownloadPipelineArtifact@2
                  inputs:
                    artifact: $(artifactName)
                    path: $(Pipeline.Workspace)/$(artifactName)
                - task: AzureStaticWebApp@0
                  inputs:
                    app_location: $(Pipeline.Workspace)/$(artifactName)
                    output_location: ""
                    skip_app_build: true
                    skip_api_build: true
                    azure_static_web_apps_api_token: $(AZURE_STATIC_WEB_APPS_API_TOKEN_GENTLE_FOREST_0542AAB03)

  - stage: Verify_Production
    dependsOn: Deploy_Production
    condition: succeeded()
    jobs:
      - job: SmokeTest
        steps:
          - script: |
              curl --fail --silent --show-error --retry 5 --retry-delay 10 "$(productionUrl)/"
              curl --fail --silent --show-error --retry 5 --retry-delay 10 "$(productionUrl)/about/"
              curl --fail --silent --show-error --retry 5 --retry-delay 10 "$(productionUrl)/services/"
              curl --fail --silent --show-error --retry 5 --retry-delay 10 "$(productionUrl)/news/"
              curl --fail --silent --show-error --retry 5 --retry-delay 10 "$(productionUrl)/map/offices-structured.json"
              curl --fail --silent --show-error --retry 5 --retry-delay 10 "$(productionUrl)/sitemap-index.xml"
            displayName: Check production pages
```

# 12. Validation and Testing

The project already ships the quality gates (`npm run lint`, `npm run check`, `npm test`, `npm audit --audit-level=high`); add further gates incrementally (formatting checks in CI, accessibility testing, broken-link checks, Playwright end-to-end tests).

```sh
npm ci
npm run lint
npm run check
npm test
npm audit --audit-level=high
```

After map changes specifically: `node --check public/map/js/main.js`, then `npm run build` (see `AGENTS.md` / `README.md`).

## Minimum Smoke Tests

- GET `/` returns HTTP 200
- GET `/about/`, `/services/`, `/news/`, `/career/`, `/brochures/`, `/help/`, `/privacy/` return HTTP 200
- GET `/map/offices-structured.json` returns HTTP 200 and valid JSON
- CSS and JavaScript assets load (check a `/_astro/*` bundle)
- Expected page title is present
- `/sitemap-index.xml` and `/robots.txt` are reachable
- Security headers present on `/` (CSP, HSTS — see the Security Model document)

# 13. Environment-Specific Configuration

Astro embeds build-time public values into generated HTML and JavaScript. The site already follows the preferred model: all asset and data URLs are **paths on the same origin** (`/map/...`, `/video/...`, `/docs/...`), and the build contains no environment-specific API endpoints. The third-party services (Genesys Cloud, TrueEngage, Microsoft Forms, GTM/GA) are referenced by absolute URLs that are identical in staging and production, so one artifact can safely move through both environments.

If runtime configuration is ever required, load a public `config.json` per environment. Never place secrets in browser-delivered JavaScript.

**Important:** If staging and production require different build-time values (e.g., a different chat deployment ID per environment), separate builds may be necessary, but this weakens the build-once promotion model and should be used only when unavoidable.

# 14. Release, Rollback, and Operations

The production release should be an auditable promotion of a verified artifact. Rollback should restore a previously successful artifact or create a git revert, rather than rewriting branch history.

## Production Release Sequence

1. Developer pushes a feature branch.
2. PR validation runs (lint, astro check, build).
3. Reviewer approves and policies pass.
4. PR is squash-merged into `master`.
5. The pipeline builds and publishes `dist/`.
6. The artifact deploys automatically to staging.
7. Staging smoke tests pass.
8. An authorized approver reviews staging and approves production.
9. The same artifact deploys to production (`gentle-forest-0542aab03`).
10. Production smoke tests pass and deployment history is retained.

## Rollback

- Redeploy the previous successful pipeline artifact when it is still retained.
- Otherwise, create a `git revert` for the problematic commit on `master` and run the normal release flow.
- Do not use force push or history rewriting as a routine rollback mechanism.

# 15. Implementation Checklist

Use the following checklist to move from the current single-SWA setup to the controlled workflow:

- [ ] Create a staging Static Web App resource (`swa-eurocenter-staging`).
- [ ] Create `website-staging` and `website-production` Azure DevOps environments.
- [ ] Store the staging deployment token as a protected secret (`SWA_STAGING_TOKEN`); keep the production token in its variable group.
- [ ] Replace the current single-job YAML with the staged reference pipeline in section 11.
- [ ] Configure required Build Validation on `master`.
- [ ] Configure reviewer, comment-resolution, and merge-type policies.
- [ ] Deny direct push, force push, and normal bypass permissions.
- [ ] Add production branch control, manual approval, and exclusive lock.
- [ ] Verify staging deployment and smoke tests.
- [ ] Run a feature-branch PR as an end-to-end test.
- [ ] Approve production and verify `www.euro-center.com`.
- [ ] Document rollback ownership and token rotation.

# Appendix A. Source References

- **Azure Repos: Git branching guidance:** https://learn.microsoft.com/azure/devops/repos/git/git-branching-guidance
- **Azure Repos: Branch policies and settings:** https://learn.microsoft.com/azure/devops/repos/git/branch-policies
- **Azure Pipelines: Triggers:** https://learn.microsoft.com/azure/devops/pipelines/build/triggers
- **Azure Pipelines: Stages:** https://learn.microsoft.com/azure/devops/pipelines/process/stages
- **Azure Pipelines: Environments:** https://learn.microsoft.com/azure/devops/pipelines/process/environments
- **Azure Pipelines: Approvals and checks:** https://learn.microsoft.com/azure/devops/pipelines/process/approvals
- **Azure Static Web Apps: Build configuration:** https://learn.microsoft.com/azure/static-web-apps/build-configuration
- **AzureStaticWebApp@0 task reference:** https://learn.microsoft.com/azure/devops/pipelines/tasks/reference/azure-static-web-app-v0
- **Azure Static Web Apps hosting plans:** https://learn.microsoft.com/azure/static-web-apps/plans
- **Astro documentation:** https://docs.astro.build
