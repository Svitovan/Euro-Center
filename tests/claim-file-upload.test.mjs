import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createContext, runInContext } from "node:vm";

const script = readFileSync(
  new URL("../src/scripts/claim-form.js", import.meta.url),
  "utf8",
);
const uploadStart = script.indexOf("function initFileUpload() {");
const uploadEnd = script.indexOf("function initFormSubmission()", uploadStart);
assert.ok(uploadStart >= 0 && uploadEnd > uploadStart);
const uploadScript = script.slice(uploadStart, uploadEnd);

function setupFileUpload() {
  const items = [];
  const fileList = {
    set innerHTML(value) {
      assert.equal(value, "");
      items.length = 0;
    },
    appendChild(item) {
      items.push(item);
    },
  };
  const fileInput = {
    files: [],
    value: "selected",
    addEventListener(type, listener) {
      this[type] = listener;
    },
  };
  const dropzone = {
    classList: { add() {}, remove() {} },
    addEventListener(type, listener) {
      this[type] = listener;
    },
  };
  const errorEl = {
    textContent: "",
    setAttribute() {},
    removeAttribute() {},
  };
  const component = {
    dataset: { maxFiles: "3", maxSizeMb: "2" },
    querySelector(selector) {
      return {
        ".file-dropzone": dropzone,
        ".file-input-hidden": fileInput,
        ".file-list": fileList,
        ".file-upload-error": errorEl,
      }[selector];
    },
  };
  const document = {
    addEventListener() {},
    querySelector(selector) {
      if (selector === ".file-upload-component") return component;
    },
    createElement(tag) {
      assert.equal(tag, "div");
      const name = { textContent: "", title: "" };
      const size = { textContent: "" };
      const remove = {
        dataset: {},
        setAttribute(attribute, value) {
          this[attribute] = value;
        },
        addEventListener(type, listener) {
          this[type] = listener;
        },
      };
      return {
        name,
        size,
        remove,
        set innerHTML(value) {
          this.markup = value;
        },
        querySelector(selector) {
          return {
            ".file-item-name": name,
            ".file-item-size": size,
            ".file-remove-btn": remove,
          }[selector];
        },
      };
    },
  };
  const context = createContext({ document, window: {} });
  runInContext(uploadScript, context);
  runInContext("initFileUpload()", context);
  return { items, fileInput, dropzone };
}

test("file names render as text and attributes, never as HTML", () => {
  const { items, fileInput, dropzone } = setupFileUpload();
  const filename = '\"><img src=x onerror=alert(1)>.png';
  fileInput.files = [{ name: filename, size: 1024, type: "image/png" }];
  fileInput.change();

  assert.equal(items.length, 1);
  assert.doesNotMatch(items[0].markup, /onerror|file-item-name" title=/);
  assert.equal(items[0].name.textContent, filename);
  assert.equal(items[0].name.title, filename);
  assert.equal(items[0].remove["aria-label"], `Remove ${filename}`);
  assert.equal(items[0].remove.dataset.index, "0");
  assert.equal(items[0].size.textContent, "1.0 KB");
  assert.equal(fileInput.value, "");

  dropzone.drop({
    preventDefault() {},
    stopPropagation() {},
    dataTransfer: {
      files: [{ name: "second.pdf", size: 2048, type: "application/pdf" }],
    },
  });
  assert.equal(items.length, 2);
  assert.equal(items[1].remove.dataset.index, "1");

  items[0].remove.click();
  assert.equal(items.length, 1);
  assert.equal(items[0].name.textContent, "second.pdf");
  assert.equal(items[0].remove.dataset.index, "0");
});
