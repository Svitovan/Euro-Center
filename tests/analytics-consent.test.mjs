import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const pages = [
  ["index.html", "G-FNWF4S8JKF"],
  ["nps-060/index.html", "G-C273RGYWZ2"],
  ["nps-100/index.html", "G-C96QW84329"],
];

function setup(page, storedConsent) {
  const html = readFileSync(
    new URL(`../dist/${page}`, import.meta.url),
    "utf8",
  );
  const scripts = [
    ...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g),
  ].map((match) => match[1]);
  const analytics = scripts.find((script) => script.includes("ga-disable-"));
  const consent = scripts.find((script) =>
    script.includes('const STORAGE_KEY = "ec_cookie_consent"'),
  );
  assert.ok(analytics, `${page} must render analytics controller`);
  assert.ok(consent, `${page} must render cookie settings`);
  assert.doesNotMatch(
    html,
    /<script[^>]+src="https:\/\/www\.googletagmanager\.com/,
  );

  const storage = new Map();
  if (storedConsent) storage.set("ec_cookie_consent", storedConsent);
  const loadedScripts = [];
  const eventListeners = new Map();
  const buttons = new Map();
  let bannerVisible = false;
  let documentClick;

  for (const id of ["cookie-accept-btn", "cookie-decline-btn"]) {
    const listeners = new Map();
    buttons.set(id, {
      addEventListener(type, listener) {
        listeners.set(type, listener);
      },
      click() {
        listeners.get("click")();
      },
    });
  }

  const window = {
    addEventListener(type, listener) {
      eventListeners.set(type, listener);
    },
    dispatchEvent(event) {
      eventListeners.get(event.type)?.(event);
    },
  };
  const document = {
    head: {
      appendChild(script) {
        loadedScripts.push(script);
      },
    },
    createElement() {
      return {};
    },
    getElementById(id) {
      if (id === "cookie-consent-banner") {
        return {
          classList: {
            add() {
              bannerVisible = true;
            },
            remove() {
              bannerVisible = false;
            },
          },
          setAttribute() {},
        };
      }
      return buttons.get(id);
    },
    addEventListener(type, listener) {
      if (type === "click") documentClick = listener;
    },
  };
  const context = {
    window,
    document,
    localStorage: {
      getItem(key) {
        return storage.get(key) ?? null;
      },
      setItem(key, value) {
        storage.set(key, value);
      },
    },
    CustomEvent: class {
      constructor(type, options) {
        this.type = type;
        this.detail = options.detail;
      }
    },
    setTimeout(callback) {
      callback();
    },
  };

  runInNewContext(analytics, context);
  runInNewContext(consent, context);

  return {
    window,
    loadedScripts,
    storage,
    buttons,
    get bannerVisible() {
      return bannerVisible;
    },
    openSettings() {
      documentClick({
        target: { closest: () => ({}) },
        preventDefault() {},
      });
    },
  };
}

for (const [page, id] of pages) {
  test(`${page}: loads GA only after consent, stops on decline`, () => {
    const state = setup(page);
    assert.equal(state.loadedScripts.length, 0);
    assert.equal(state.bannerVisible, true);

    state.buttons.get("cookie-decline-btn").click();
    assert.equal(state.storage.get("ec_cookie_consent"), "denied");
    assert.equal(state.loadedScripts.length, 0);
    assert.equal(state.bannerVisible, false);

    state.openSettings();
    assert.equal(state.bannerVisible, true);
    state.buttons.get("cookie-accept-btn").click();
    assert.equal(state.loadedScripts.length, 1);
    assert.equal(
      state.loadedScripts[0].src,
      `https://www.googletagmanager.com/gtag/js?id=${id}`,
    );
    assert.equal(state.window[`ga-disable-${id}`], false);
    assert.equal(state.window.dataLayer[0][2].analytics_storage, "granted");

    state.openSettings();
    state.buttons.get("cookie-decline-btn").click();
    assert.equal(state.window[`ga-disable-${id}`], true);
    assert.equal(state.window.dataLayer.at(-1)[2].analytics_storage, "denied");

    state.openSettings();
    state.buttons.get("cookie-accept-btn").click();
    assert.equal(state.loadedScripts.length, 1);
    assert.equal(state.window[`ga-disable-${id}`], false);
    assert.equal(state.window.dataLayer.at(-1)[2].analytics_storage, "granted");
  });

  test(`${page}: respects saved consent on page load`, () => {
    const denied = setup(page, "denied");
    assert.equal(denied.loadedScripts.length, 0);
    assert.equal(denied.bannerVisible, false);
    denied.openSettings();
    assert.equal(denied.bannerVisible, true);

    const granted = setup(page, "granted");
    assert.equal(granted.loadedScripts.length, 1);
    assert.equal(granted.window[`ga-disable-${id}`], false);
    assert.equal(granted.bannerVisible, false);
  });
}

test("cookie consent banner provides direct hyperlink to Privacy Policy (GDPR-01)", () => {
  const html = readFileSync(new URL("../dist/index.html", import.meta.url), "utf8");
  assert.match(
    html,
    /<a\b[^>]*href="\/privacy\/"[^>]*class="cookie-banner__link"[^>]*>Privacy Policy<\/a>/,
    "Cookie banner must include a direct link to the Privacy Policy with class cookie-banner__link",
  );
});

test("multilingual pages render appropriate html lang attributes (A11Y-01 / WCAG 3.1.1)", () => {
  const langExpectations = [
    { page: "index.html", lang: "en" },
    { page: "new-claim-form-th/index.html", lang: "th" },
    { page: "nps-060/index.html", lang: "cs" },
    { page: "nps-100/index.html", lang: "es" },
    { page: "chat-158/index.html", lang: "bg" },
  ];

  for (const { page, lang } of langExpectations) {
    const html = readFileSync(new URL(`../dist/${page}`, import.meta.url), "utf8");
    const langMatch = html.match(/<html\b[^>]*\blang="([^"]+)"/);
    assert.ok(langMatch, `${page} must include an html lang attribute`);
    assert.strictEqual(
      langMatch[1],
      lang,
      `${page} must have lang="${lang}", got "${langMatch[1]}"`,
    );
  }
});

