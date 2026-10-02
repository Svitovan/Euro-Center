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

