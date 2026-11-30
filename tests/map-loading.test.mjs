import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createContext, runInContext } from "node:vm";

const controller = readFileSync(
  new URL("../public/map/js/main.js", import.meta.url),
  "utf8",
);
const embedded = readFileSync(
  new URL("../src/components/InteractiveMap.astro", import.meta.url),
  "utf8",
).match(/<script is:inline>([\s\S]*?)<\/script>/)?.[1];
const standalone = readFileSync(
  new URL("../public/map/index.html", import.meta.url),
  "utf8",
).match(/<script>([\s\S]*?)<\/script>/)?.[1];
assert.ok(embedded && standalone);

function element() {
  const attributes = {};
  const listeners = {};
  return {
    attributes,
    listeners,
    hidden: false,
    setAttribute(name, value) {
      attributes[name] = value;
    },
    getAttribute(name) {
      return attributes[name];
    },
    removeAttribute(name) {
      delete attributes[name];
    },
    addEventListener(name, handler) {
      listeners[name] = handler;
    },
  };
}

function setupController(fetch, labels = {}) {
  const map = element();
  const status = element();
  const message = element();
  const retry = element();
  const svg = {
    ...element(),
    children: [],
    appendChild(child) {
      this.children.push(child);
    },
  };
  const tabs = [{ disabled: true }, { disabled: true }];
  map.setAttribute("data-map-base", "/map");
  map.setAttribute("data-map-i18n", JSON.stringify(labels));
  map.querySelector = (selector) =>
    selector === ".interactive-map__status" ? status : null;
  map.querySelectorAll = () => tabs;
  status.querySelector = (selector) =>
    selector === ".interactive-map__status-message" ? message : retry;
  const document = {
    readyState: "complete",
    querySelector: (selector) => (selector === ".homepage-map" ? map : null),
    getElementById: (id) => (id === "worldMap" ? svg : null),
    createElementNS: () => ({
      ...element(),
      appendChild() {},
      setAttributeNS() {},
    }),
  };
  const errors = [];
  runInContext(
    controller,
    createContext({
      document,
      window: {},
      fetch,
      console: { error: (...args) => errors.push(args) },
    }),
  );
  return { map, status, message, retry, svg, tabs, errors };
}

const success = (value) => ({ ok: true, json: async () => value });
const payloads = [{ AA: "M0 0" }, [], []];
const settle = () => new Promise((resolve) => setImmediate(resolve));

test("starts all three JSON requests before any completes", async () => {
  const calls = [];
  const resolvers = [];
  const ui = setupController((url) => {
    calls.push(url);
    return new Promise((resolve) => resolvers.push(resolve));
  });
  assert.deepEqual(calls, [
    "/map/map-paths.json",
    "/map/offices-structured.json",
    "/map/countries.json",
  ]);
  assert.equal(ui.map.attributes["data-map-state"], "loading");
  resolvers.forEach((resolve, index) => resolve(success(payloads[index])));
  await settle();
  assert.equal(ui.map.attributes["data-map-state"], "ready");
  assert.equal(ui.status.hidden, true);
  assert.equal(ui.svg.children.length, 2);
  assert.ok(ui.tabs.every((tab) => !tab.disabled));
});

for (const failure of ["HTTP", "invalid JSON"]) {
  test(`shows ${failure} failure and retries all JSON requests`, async () => {
    let calls = 0;
    const ui = setupController(() => {
      const index = calls++ % 3;
      if (calls <= 3 && index === 1) {
        return failure === "HTTP"
          ? Promise.resolve({ ok: false, status: 503 })
          : Promise.resolve({
              ok: true,
              json: async () => {
                throw new SyntaxError("bad JSON");
              },
            });
      }
      return Promise.resolve(success(payloads[index]));
    });
    await settle();
    assert.equal(calls, 3);
    assert.equal(ui.map.attributes["data-map-state"], "error");
    assert.equal(ui.status.attributes.role, "alert");
    assert.equal(ui.retry.hidden, false);
    assert.equal(ui.svg.children.length, 0);
    assert.ok(ui.tabs.every((tab) => tab.disabled));
    assert.match(
      ui.errors[0][1].message,
      failure === "HTTP" ? /HTTP 503/ : /invalid JSON/,
    );
    ui.retry.listeners.click();
    await settle();
    assert.equal(calls, 6);
    assert.equal(ui.map.attributes["data-map-state"], "ready");
    assert.equal(ui.status.hidden, true);
    assert.equal(ui.retry.hidden, true);
    assert.equal(ui.svg.children.length, 2);
  });
}

test("rejects valid JSON with an unusable map structure", async () => {
  let calls = 0;
  const ui = setupController(() =>
    Promise.resolve(success([{}, [], []][calls++ % 3])),
  );
  await settle();
  assert.equal(ui.map.attributes["data-map-state"], "error");
  assert.equal(ui.retry.hidden, false);
  assert.match(ui.errors[0][1].message, /Invalid map data structure/);
});

function setupLoader(
  source,
  withObserver,
  labels = {
    loading: "Loading map…",
    error: "The map could not be loaded. Please try again.",
  },
) {
  const map = element();
  map.dataset = { mapLoading: labels.loading, mapError: labels.error };
  const status = element();
  const message = element();
  const retry = element();
  const section = {
    querySelector: () => map,
    scripts: [],
    appendChild(script) {
      this.scripts.push(script);
    },
  };
  map.querySelector = () => status;
  status.querySelector = (selector) =>
    selector === ".interactive-map__status-message" ? message : retry;
  const document = {
    getElementById: () => section,
    querySelector: () => map,
    body: section,
    createElement: () => ({
      remove() {
        this.removed = true;
      },
    }),
  };
  let observer;
  const IntersectionObserver = withObserver
    ? class {
        constructor(callback, options) {
          this.callback = callback;
          this.options = options;
          observer = this;
        }
        observe(target) {
          this.target = target;
        }
        disconnect() {
          this.disconnected = true;
        }
      }
    : undefined;
  runInContext(source, createContext({ document, IntersectionObserver }));
  return { map, status, message, retry, section, observer };
}

test("embedded controller waits for proximity and retries after script onerror", () => {
  const ui = setupLoader(embedded, true);
  assert.equal(ui.section.scripts.length, 0);
  assert.equal(ui.observer.options.rootMargin, "400px 0px");
  ui.observer.callback([{ isIntersecting: false }]);
  assert.equal(ui.section.scripts.length, 0);
  ui.observer.callback([{ isIntersecting: true }]);
  assert.equal(ui.section.scripts[0].src, "/map/js/main.js?v=16");
  assert.equal(ui.message.textContent, "Loading map…");
  ui.section.scripts[0].onerror();
  assert.equal(
    ui.message.textContent,
    "The map could not be loaded. Please try again.",
  );
  assert.equal(ui.map.attributes["data-map-state"], "error");
  assert.equal(ui.status.attributes.role, "alert");
  assert.equal(ui.retry.hidden, false);
  ui.retry.listeners.click();
  assert.equal(ui.section.scripts.length, 2);
  ui.section.scripts[1].onload();
  ui.retry.listeners.click();
  assert.equal(ui.section.scripts.length, 2);
});

test("embedded fallback and standalone request controller immediately", () => {
  const fallback = setupLoader(embedded, false);
  const standaloneUi = setupLoader(standalone, false);
  assert.equal(fallback.section.scripts[0].src, "/map/js/main.js?v=16");
  assert.equal(standaloneUi.section.scripts[0].src, "/map/js/main.js?v=16");
  standaloneUi.section.scripts[0].onerror();
  assert.equal(standaloneUi.retry.hidden, false);
  standaloneUi.retry.listeners.click();
  assert.equal(standaloneUi.section.scripts.length, 2);
});

for (const locale of ["de", "es", "fr"]) {
  test(`${locale}: map loader and controller preserve translated status messages on retry`, async () => {
    const html = readFileSync(
      new URL(`../dist/${locale}/index.html`, import.meta.url),
      "utf8",
    );
    const encoded = html.match(/data-map-i18n="([^"]*)"/)[1];
    const labels = JSON.parse(
      encoded
        .replace(/&quot;/g, '"')
        .replace(/&#39;|&#x27;/g, "'")
        .replace(/&amp;/g, "&"),
    );
    const loader = setupLoader(embedded, false, labels);
    assert.equal(loader.message.textContent, labels.loading);
    loader.section.scripts[0].onerror();
    assert.equal(loader.message.textContent, labels.error);
    loader.retry.listeners.click();
    assert.equal(loader.message.textContent, labels.loading);

    let failing = true;
    let calls = 0;
    const controllerUi = setupController(
      () =>
        Promise.resolve(
          failing ? { ok: false, status: 503 } : success(payloads[calls++ % 3]),
        ),
      labels,
    );
    assert.equal(controllerUi.message.textContent, labels.loading);
    await settle();
    assert.equal(controllerUi.message.textContent, labels.error);
    failing = false;
    controllerUi.retry.listeners.click();
    assert.equal(controllerUi.message.textContent, labels.loading);
    await settle();
    assert.equal(controllerUi.map.attributes["data-map-state"], "ready");
  });
}
