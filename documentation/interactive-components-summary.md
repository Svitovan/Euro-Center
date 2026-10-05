# Interactive Components (Astro Islands) Implementation Summary

**Project:** `ec-astro-web` — Euro-Center Global Assistance  
**Framework:** Astro 7 (Static Site Generation / SSG)  
**Task:** Implement any required interactive components (Astro islands)  
**Status:** Completed

---

## 1. Overview & Architectural Approach

In accordance with Astro's **Islands Architecture**, pages are pre-rendered into static HTML with **zero unnecessary client-side JavaScript**. Dynamic functionality is strictly isolated into lightweight client-side components ("islands").

To maintain top-tier performance (100/100 Lighthouse scores), strict Content Security Policy (CSP) compliance on Azure Static Web Apps, and project guidelines (Vanilla CSS + HTML + native JavaScript), all interactive components are implemented using native Astro client scripts and standard browser APIs rather than heavy external UI libraries (React/Vue).

---

## 2. Quick Reference Table

| Component                         | Category / Island Strategy           | Primary Files                                                            | Status                                     |
| --------------------------------- | ------------------------------------ | ------------------------------------------------------------------------ | ------------------------------------------ |
| **Office & Medical Network Map**  | Client script (`defer`)              | `src/components/InteractiveMap.astro`, `public/map/js/main.js`           | Ready                                      |
| **International Phone Combobox**  | Scoped client module                 | `src/components/forms/PhoneInput.astro`, `src/scripts/claim-form.js`     | Ready                                      |
| **Document Upload Dropzone**      | Scoped client module                 | `src/components/forms/FileUploadZone.astro`, `src/scripts/claim-form.js` | Ready                                      |
| **Claim Form Logic & Sync**       | Scoped client module                 | `src/pages/new-claim-form.astro`, `src/pages/new-claim-form-th.astro`    | Submission Gated (Direct Contact Fallback) |
| **Hero Gallery Slideshow**        | Scoped client module                 | `src/components/HeroSlider.astro`, `src/scripts/home-interactive.js`     | Ready                                      |
| **Case Studies Carousel**         | Scoped client module                 | `src/components/CaseStudies.astro`, `src/scripts/home-interactive.js`    | Ready                                      |
| **Statistics Counter**            | Lazy island (`IntersectionObserver`) | `src/components/StatsCounter.astro`, `src/scripts/home-interactive.js`   | Ready                                      |
| **Mobile Drawer Navigation**      | Scoped client module                 | `src/components/Header.astro`, `src/scripts/mobile-nav.js`               | Ready                                      |
| **GDPR Cookie Consent Banner**    | Inlined client script                | `src/components/CookieConsent.astro`                                     | Ready                                      |
| **Custom Video Player**           | Scoped client script                 | `src/components/VideoPlayer.astro`                                       | Ready                                      |
| **Live Chat & Form Integrations** | Embedded SDK / Sandboxed iframe      | `src/components/chats/GenesysChat.astro`, `ChatLanding.astro`            | Ready                                      |

---

## 3. Detailed Component Breakdown

### 1. World Office & Medical Network Map

- **Files:** `src/components/InteractiveMap.astro`, `public/map/js/main.js`, `public/map/css/styles.css`
- **Features:**
  - Tabbed mode switching between Euro-Center Network and Medical Provider Network.
  - Interactive SVG world map with reactive country outlines and office pins.
  - Interactive office selection card with branch details and clear selection action.
  - Zoom controls (Zoom In, Zoom Out, Reset view) and country hover tooltips with clinic counts.
  - Asynchronous data fetching from `public/map/offices-structured.json` and `public/map/countries.json`.
  - Accessible implementation: `role="tablist"`, `aria-live="polite"`, keyboard accessibility.

### 2. International Phone Input Combobox

- **Files:** `src/components/forms/PhoneInput.astro`, `src/scripts/claim-form.js`, `src/data/country-dial-codes.json`
- **Features:**
  - Custom searchable dropdown displaying country emoji flags, names, and dial codes.
  - Quick-access group of pinned priority countries (core Euro-Center markets) followed by an alphabetical list.
  - **Responsive dual-mode design:** Accessible popover combobox on desktop; switches to native mobile OS picker (`<select>`) on screens `<640px`.
  - Smart automatic country preselection based on user locale and timezone.

### 3. Drag-and-Drop Document Upload Zone

- **Files:** `src/components/forms/FileUploadZone.astro`, `src/scripts/claim-form.js`
- **Features:**
  - Modern dropzone supporting both drag-and-drop file gestures and system file dialog.
  - Real-time client-side validation for file types (`.pdf`, `.txt`, `.jpg`, `.png`, `.webp`), size limits (up to 2 MB per file), and count limits (up to 3 files).
  - Dynamic file item list displaying file names, formatted byte sizes, and individual remove buttons.
  - Screen reader announcements via `aria-live="polite"`.

### 4. Multi-Step Claim Notification Form Logic

- **Files:** `src/pages/new-claim-form.astro`, `src/pages/new-claim-form-th.astro`, `src/scripts/claim-form.js`
- **Features:**
  - **"Same as Policy Holder" data sync:** Instant one-click replication of personal and contact information into Claimant and Contact Person blocks with visual badge feedback (`✓ Copied` / `✓ คัดลอกแล้ว`).
  - Dynamic cross-field date validation: Verifies departure date precedes return date; validates date of birth against current date.
  - Full multi-language support (English and Thai versions).
  - **Operational Posture (Gated):** Form submission is temporarily disabled (`action="#"`, submit button disabled) with an guidance banner directing users to verified direct email (`help@euro-center.com`) and office contacts, preventing unauthenticated transmission of personal health and insurance data. Reactivation requires an authenticated, durable backend.

### 5. Hero Gallery Slideshow

- **Files:** `src/components/HeroSlider.astro`, `src/scripts/home-interactive.js`
- **Features:**
  - Timed slide transitions with an accessible Pause/Resume button.
  - Interactive pagination dots supporting keyboard navigation (Arrow Left/Right, Home, End).
  - Auto-pause safeguards on hover, keyboard focus, background tab visibility, and OS `prefers-reduced-motion` settings.

### 6. Case Studies Carousel

- **Files:** `src/components/CaseStudies.astro`, `src/scripts/home-interactive.js`
- **Features:**
  - Next and previous navigation buttons with sliding track animations.
  - Pointer and touch swipe gesture support with pointer capture for mobile devices.
  - Dynamic viewport height calculation to match active slide content on narrow viewports.
  - Proper accessibility management using `aria-hidden` and `inert` on non-active slides.

### 7. Statistics Counter (Lazy Island)

- **Files:** `src/components/StatsCounter.astro`, `src/scripts/home-interactive.js`
- **Features:**
  - Lazy execution via `IntersectionObserver` (triggers only when scrolled into the viewport).
  - Smooth cubic-eased counter animation.
  - Respects `prefers-reduced-motion` preferences by rendering final values immediately.

### 8. Mobile Drawer Navigation

- **Files:** `src/components/Header.astro`, `src/scripts/mobile-nav.js`
- **Features:**
  - Animated hamburger button toggle with `aria-expanded` state tracking.
  - **Keyboard Focus Trap:** Keeps `Tab` / `Shift+Tab` focus trapped inside the opened drawer.
  - Closes on `Escape` key, overlay tap, navigation link click, or window resize (>992px).
  - Locks background page scrolling (`overflow: hidden`) when the menu is active.

### 9. GDPR Cookie Consent Banner

- **Files:** `src/components/CookieConsent.astro`
- **Features:**
  - Delayed slide-in animation if user consent has not yet been recorded.
  - Consent persistence in browser `localStorage` (`ec_cookie_consent`).
  - Google Consent Mode v2 integration via `window.gtag("consent", "update", ...)`.
  - Re-openable at any time from the footer via `open-cookie-settings` event triggers.

### 10. Custom Video Player

- **Files:** `src/components/VideoPlayer.astro`
- **Features:**
  - Custom branded play overlay button over poster frame.
  - State synchronization on `play`, `pause`, and `ended` media events.

### 11. Live Chat & Service Form Integrations

- **Files:** `src/components/chats/GenesysChat.astro`, `src/components/chats/ChatLanding.astro`, `/nps-*`, `/ms-form-*`
- **Features:**
  - Genesys Cloud Web Messaging SDK with automatic open behavior upon initialization (`Messenger.ready`).
  - Responsive embedded Microsoft Forms iframes for customer NPS feedback, regional inquiries, and internal workflows.
  - Strictly governed by route-scoped CSP directives in `public/staticwebapp.config.json`.

---

## 4. Verification & Quality Gates

- **TypeScript & Astro Diagnostics:** `npm run check` (0 errors, 0 warnings).
- **Code Quality & Linter:** `npm run lint` (0 errors, full ESLint and Prettier compliance).
- **Production Build:** `npm run build` (All static routes successfully compiled to `dist/`).
