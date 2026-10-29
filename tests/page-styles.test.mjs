import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

function pageStyles(route) {
  const html = readFileSync(
    new URL(`../dist/${route}`, import.meta.url),
    "utf8",
  );
  const imports = [...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*>/g)]
    .map(([tag]) => tag.match(/href="([^"]+)"/)?.[1])
    .filter((href) => href?.startsWith("/_astro/"))
    .map((href) =>
      readFileSync(new URL(`../dist${href}`, import.meta.url), "utf8"),
    );
  const inline = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map(
    (match) => match[1],
  );
  return [...imports, ...inline].join("\n");
}

test("home gets hero and video styles, but NPS pages do not", () => {
  const home = pageStyles("index.html");
  assert.match(home, /\.hero-slide/);
  assert.match(home, /\.video-player/);

  for (const route of ["nps-060/index.html", "nps-100/index.html"]) {
    const css = pageStyles(route);
    assert.doesNotMatch(css, /\.hero-slide|\.claim-page|\.news-card/);
  }
});

test("content pages retain shared styles and only their own feature styles", () => {
  const news = pageStyles("news/index.html");
  assert.match(news, /\.content-page__body/);
  assert.match(news, /\.news-card/);
  assert.doesNotMatch(news, /\.hero-slide|\.claim-page/);

  const help = pageStyles("help/index.html");
  assert.match(help, /\.content-page__body/);
  assert.match(help, /\.video-player/);
  assert.doesNotMatch(help, /\.hero-slide|\.claim-page/);

  const claim = pageStyles("new-claim-form/index.html");
  assert.match(claim, /\.claim-page/);
  assert.doesNotMatch(claim, /\.hero-slide|\.news-card/);

  const career = pageStyles("career/index.html");
  assert.match(career, /\.content-page__body/);
  assert.match(career, /\.vacancy-card/);
  assert.doesNotMatch(career, /\.hero-slide|\.claim-page/);

  const vacancy = pageStyles(
    "career/german-speaking-coordinator-capetown/index.html",
  );
  assert.match(vacancy, /\.content-page__body/);
  assert.match(vacancy, /\.job-meta-grid/);
  assert.match(vacancy, /\.job-apply-box/);
  assert.doesNotMatch(vacancy, /\.hero-slide|\.claim-page/);

  const imprint = pageStyles("imprint/index.html");
  assert.match(imprint, /\.content-page__body/);
  assert.match(imprint, /\.imprint-body/);
  assert.match(imprint, /\.imprint-card/);
  assert.doesNotMatch(imprint, /\.hero-slide|\.claim-page/);
});
