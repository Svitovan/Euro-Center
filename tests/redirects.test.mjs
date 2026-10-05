import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

test("staticwebapp.config.json defines valid 301 redirects to existing targets", () => {
  const configPath = new URL(
    "../public/staticwebapp.config.json",
    import.meta.url,
  );
  const config = JSON.parse(readFileSync(configPath, "utf8"));
  const routes = config.routes || [];

  const redirectRoutes = routes.filter((r) => r.redirect);
  assert.ok(
    redirectRoutes.length >= 20,
    `Expected at least 20 redirect rules, got ${redirectRoutes.length}`,
  );

  for (const rule of redirectRoutes) {
    assert.strictEqual(
      rule.statusCode,
      301,
      `Route ${rule.route} must have statusCode 301`,
    );
    assert.ok(
      rule.route.startsWith("/"),
      `Route ${rule.route} must start with /`,
    );
    assert.ok(
      rule.redirect.startsWith("/"),
      `Redirect target ${rule.redirect} must start with /`,
    );

    // Verify target exists in dist or public
    const targetClean = rule.redirect.split("?")[0].split("#")[0];
    if (targetClean === "" || targetClean === "/") {
      assert.ok(
        existsSync(new URL("../dist/index.html", import.meta.url)),
        "Homepage must exist",
      );
    } else if (targetClean.endsWith(".pdf") || targetClean.endsWith(".xml")) {
      const distFile = new URL(`../dist${targetClean}`, import.meta.url);
      const publicFile = new URL(`../public${targetClean}`, import.meta.url);
      assert.ok(
        existsSync(distFile) || existsSync(publicFile),
        `Redirect target file ${targetClean} must exist in dist or public`,
      );
    } else {
      const pageDir = targetClean.replace(/^\/|\/$/g, "");
      const distIndex = new URL(
        `../dist/${pageDir}/index.html`,
        import.meta.url,
      );
      const publicIndex = new URL(
        `../public/${pageDir}/index.html`,
        import.meta.url,
      );
      assert.ok(
        existsSync(distIndex) || existsSync(publicIndex),
        `Redirect target page ${targetClean} must exist in dist/ (${distIndex})`,
      );
    }
  }
});

test("redirect routes do not contain circular mappings", () => {
  const configPath = new URL(
    "../public/staticwebapp.config.json",
    import.meta.url,
  );
  const config = JSON.parse(readFileSync(configPath, "utf8"));
  const redirectRoutes = (config.routes || []).filter((r) => r.redirect);

  const targets = new Set(redirectRoutes.map((r) => r.redirect));
  for (const rule of redirectRoutes) {
    const cleanRoute = rule.route.replace(/\*$/, "");
    assert.ok(
      !targets.has(cleanRoute),
      `Circular redirect detected: ${cleanRoute} is both a redirect source and target`,
    );
  }
});

test("staticwebapp.config.json defines HTTP 404 responseOverrides and claim form accessibility", () => {
  const configPath = new URL(
    "../public/staticwebapp.config.json",
    import.meta.url,
  );
  const config = JSON.parse(readFileSync(configPath, "utf8"));

  // Verify responseOverrides for true HTTP 404 status on missing pages
  assert.ok(
    config.responseOverrides?.["404"],
    "responseOverrides.404 must be defined",
  );
  assert.strictEqual(config.responseOverrides["404"].statusCode, 404);
  assert.strictEqual(config.responseOverrides["404"].rewrite, "/404.html");

  // Verify navigationFallback is omitted to prevent SPA soft-404 returning HTTP 200 on missing pages
  assert.strictEqual(
    config.navigationFallback,
    undefined,
    "navigationFallback must not be defined to prevent soft 404s (HTTP 200) on static Astro sites",
  );

  // Verify dist/404.html exists
  assert.ok(
    existsSync(new URL("../dist/404.html", import.meta.url)),
    "dist/404.html must exist as the 404 target page",
  );

  // Verify claim form page is built and accessible
  assert.ok(
    existsSync(new URL("../dist/new-claim-form/index.html", import.meta.url)),
    "dist/new-claim-form/index.html must exist and be accessible",
  );

  // Verify legacy /claim-notification-form redirects to /new-claim-form/
  const routes = config.routes || [];
  const claimRedirect = routes.find(
    (r) => r.route === "/claim-notification-form*",
  );
  assert.ok(claimRedirect, "Redirect rule for /claim-notification-form* must exist");
  assert.strictEqual(claimRedirect.redirect, "/new-claim-form/");
  assert.strictEqual(claimRedirect.statusCode, 301);

  // Verify legacy /privacy-policy and /careers redirects
  const privacyRedirect = routes.find((r) => r.route === "/privacy-policy*");
  assert.ok(privacyRedirect, "Redirect rule for /privacy-policy* must exist");
  assert.strictEqual(privacyRedirect.redirect, "/privacy/");
  assert.strictEqual(privacyRedirect.statusCode, 301);

  const careersRedirect = routes.find((r) => r.route === "/careers*");
  assert.ok(careersRedirect, "Redirect rule for /careers* must exist");
  assert.strictEqual(careersRedirect.redirect, "/career/");
  assert.strictEqual(careersRedirect.statusCode, 301);
});

test("trailingSlash configuration and SEO protections are enforced", () => {
  const configPath = new URL(
    "../public/staticwebapp.config.json",
    import.meta.url,
  );
  const config = JSON.parse(readFileSync(configPath, "utf8"));
  assert.strictEqual(
    config.trailingSlash,
    "always",
    "trailingSlash must be set to 'always' in staticwebapp.config.json",
  );

  // SEO-02 / L06: Standalone map page metadata, stylesheet path, landmarks, and robots.txt rule
  const mapHtml = readFileSync(
    new URL("../dist/map/index.html", import.meta.url),
    "utf8",
  );
  assert.match(
    mapHtml,
    /<meta\s+name="robots"\s+content="noindex,\s*nofollow"\s*\/?>/i,
    "dist/map/index.html must include noindex, nofollow meta tag",
  );
  assert.match(
    mapHtml,
    /<meta\s+name="description"\s+content="[^"]+"\s*\/?>/i,
    "dist/map/index.html must include meta description",
  );
  assert.match(
    mapHtml,
    /<link\s+rel="stylesheet"\s+href="\/map\/css\/styles\.css(\?v=\d+)?"\s*\/?>/i,
    "dist/map/index.html must load stylesheet from absolute path /map/css/styles.css",
  );
  assert.match(
    mapHtml,
    /<main\b[^>]*>/i,
    "dist/map/index.html must wrap primary content in <main> landmark",
  );
  assert.match(
    mapHtml,
    /<h1\b[^>]*class="homepage-map__headline"/i,
    "dist/map/index.html must use <h1> for primary map headline",
  );

  const robotsTxt = readFileSync(
    new URL("../dist/robots.txt", import.meta.url),
    "utf8",
  );
  assert.match(
    robotsTxt,
    /Disallow:\s*\/map\/index\.html/,
    "robots.txt must disallow /map/index.html",
  );
  assert.doesNotMatch(
    robotsTxt,
    /Disallow:\s*\/map\/\s*$/,
    "robots.txt must NOT disallow the entire /map/ folder to preserve assets for the homepage",
  );

  // SEO-03: 404 page does not inject canonical tag or BreadcrumbList schema
  const notFoundHtml = readFileSync(
    new URL("../dist/404.html", import.meta.url),
    "utf8",
  );
  assert.doesNotMatch(
    notFoundHtml,
    /<link\b[^>]*rel="canonical"/i,
    "dist/404.html must not include a canonical link tag",
  );
  assert.doesNotMatch(
    notFoundHtml,
    /"BreadcrumbList"/,
    "dist/404.html must not include BreadcrumbList schema",
  );
  assert.doesNotMatch(
    notFoundHtml,
    /"@type"\s*:\s*"WebPage"/,
    "dist/404.html must not include WebPage schema for 404",
  );

  // SEO-01: Header and footer links must have trailing slashes
  const homeHtml = readFileSync(
    new URL("../dist/index.html", import.meta.url),
    "utf8",
  );
  assert.match(homeHtml, /href="\/about\/"/);
  assert.match(homeHtml, /href="\/services\/"/);
  assert.match(homeHtml, /href="\/help\/"/);
  assert.match(homeHtml, /href="\/news\/"/);
  assert.match(homeHtml, /href="\/brochures\/"/);
  assert.match(homeHtml, /href="\/career\/"/);
  assert.match(homeHtml, /href="\/privacy\/"/);
  assert.doesNotMatch(homeHtml, /href="\/about"/);
  assert.doesNotMatch(homeHtml, /href="\/services"/);
  assert.doesNotMatch(homeHtml, /href="\/help"/);
  assert.doesNotMatch(homeHtml, /href="\/news"/);
  assert.doesNotMatch(homeHtml, /href="\/brochures"/);
  assert.doesNotMatch(homeHtml, /href="\/career"/);
  assert.doesNotMatch(homeHtml, /href="\/privacy"/);

  // L02: Open Graph dimensions must accurately reflect og-default.jpg (1000x705)
  assert.match(
    homeHtml,
    /<meta\s+property="og:image:width"\s+content="1000"\s*\/?>/,
    "Home page must declare og:image:width as 1000",
  );
  assert.match(
    homeHtml,
    /<meta\s+property="og:image:height"\s+content="705"\s*\/?>/,
    "Home page must declare og:image:height as 705",
  );
  assert.doesNotMatch(
    homeHtml,
    /<meta\s+property="og:image:width"\s+content="1200"\s*\/?>/,
    "Home page must not declare obsolete og:image:width 1200",
  );
});

test("staticwebapp.config.json defines valid 301 redirects for legacy language pages (DE, FR, ES)", () => {
  const configPath = new URL(
    "../public/staticwebapp.config.json",
    import.meta.url,
  );
  const config = JSON.parse(readFileSync(configPath, "utf8"));
  const routes = config.routes || [];

  const expectedLanguageRoutes = [
    { route: "/de/about-us-de*", redirect: "/about/", statusCode: 301 },
    { route: "/de/our-services-de*", redirect: "/services/", statusCode: 301 },
    { route: "/de*", redirect: "/", statusCode: 301 },
    { route: "/fr/about-us-fr*", redirect: "/about/", statusCode: 301 },
    { route: "/fr/our-services-fr*", redirect: "/services/", statusCode: 301 },
    { route: "/fr*", redirect: "/", statusCode: 301 },
    { route: "/homepage-es*", redirect: "/", statusCode: 301 },
  ];

  for (const expected of expectedLanguageRoutes) {
    const match = routes.find((r) => r.route === expected.route);
    assert.ok(match, `Route ${expected.route} must be configured`);
    assert.strictEqual(match.redirect, expected.redirect);
    assert.strictEqual(match.statusCode, expected.statusCode);
  }

  // Verify /about-us* handles /about-us and /about-us-es
  const aboutMatch = routes.find((r) => r.route === "/about-us*");
  assert.ok(aboutMatch, "Route /about-us* must be configured");
  assert.strictEqual(aboutMatch.redirect, "/about/");

  // Ensure more specific routes precede catch-all wildcards
  const routeIndices = routes.map((r) => r.route);
  assert.ok(
    routeIndices.indexOf("/de/about-us-de*") < routeIndices.indexOf("/de*"),
    "/de/about-us-de* must precede /de*",
  );
  assert.ok(
    routeIndices.indexOf("/de/our-services-de*") < routeIndices.indexOf("/de*"),
    "/de/our-services-de* must precede /de*",
  );
  assert.ok(
    routeIndices.indexOf("/fr/about-us-fr*") < routeIndices.indexOf("/fr*"),
    "/fr/about-us-fr* must precede /fr*",
  );
  assert.ok(
    routeIndices.indexOf("/fr/our-services-fr*") < routeIndices.indexOf("/fr*"),
    "/fr/our-services-fr* must precede /fr*",
  );

  // SWA Validation Check: Ensure no subsequent route is covered/shadowed by an earlier wildcard route
  for (let i = 0; i < routes.length; i++) {
    const r1 = routes[i];
    if (!r1.route || !r1.route.endsWith("*")) continue;
    const prefix = r1.route.slice(0, -1);
    for (let j = i + 1; j < routes.length; j++) {
      const r2 = routes[j];
      if (!r2.route) continue;
      assert.ok(
        !r2.route.startsWith(prefix),
        `Route ${r2.route} at index ${j} is shadowed by earlier wildcard route ${r1.route} at index ${i}`,
      );
    }
  }
});

test("heading accessibility: stable page-level h1 on homepage outside slider and consistent claim success hierarchy (L04)", () => {
  const homeHtmlPath = new URL("../dist/index.html", import.meta.url);
  assert.ok(existsSync(homeHtmlPath), "dist/index.html must exist");
  const homeHtml = readFileSync(homeHtmlPath, "utf8");

  // 1. Must have stable h1.sr-only outside the rotating slides
  assert.match(
    homeHtml,
    /<h1\b[^>]*class="[^"]*\bsr-only\b[^"]*"[^>]*>Euro-Center\s*—\s*Local Assistance Worldwide<\/h1>/i,
    "Homepage must have a stable, screen-reader accessible <h1> outside rotating panels",
  );

  // 2. All hero slides must use <h2> for slide titles to maintain clean hierarchy without losing <h1>
  const heroSlideTitleMatches = [...homeHtml.matchAll(/<h([1-6])\b[^>]*class="[^"]*hero-title[^"]*"/gi)];
  assert.ok(
    heroSlideTitleMatches.length >= 3,
    "Homepage hero slider must have at least 3 slide titles",
  );
  for (const match of heroSlideTitleMatches) {
    assert.strictEqual(
      match[1],
      "2",
      `Hero slide titles must use <h2>, found <h${match[1]}>`,
    );
  }

  // 3. Verify claim success screens do not have an <h4> directly beneath <h2>
  for (const page of ["new-claim-form/index.html", "new-claim-form-th/index.html"]) {
    const claimHtmlPath = new URL(`../dist/${page}`, import.meta.url);
    if (!existsSync(claimHtmlPath)) continue;
    const claimHtml = readFileSync(claimHtmlPath, "utf8");
    const successCardMatch = claimHtml.match(/<div\b[^>]*class="[^"]*claim-success-card[^"]*"[\s\S]*?<\/div>\s*<\/div>\s*<\/main>/i);
    if (successCardMatch) {
      assert.doesNotMatch(
        successCardMatch[0],
        /<h4\b/i,
        `${page} success card must not skip to <h4> heading level`,
      );
    }
  }
});



