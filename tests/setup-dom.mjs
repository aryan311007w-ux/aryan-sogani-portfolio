import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  url: "http://localhost:3000",
});

const { window } = dom;

function defineGlobal(key, value) {
  if (!(key in globalThis)) {
    Object.defineProperty(globalThis, key, {
      configurable: true,
      writable: true,
      value,
    });
  }
}

defineGlobal("window", window);
defineGlobal("document", window.document);
defineGlobal("localStorage", window.localStorage);
defineGlobal("Event", window.Event);
defineGlobal("CustomEvent", window.CustomEvent);
defineGlobal("MouseEvent", window.MouseEvent);
defineGlobal("KeyboardEvent", window.KeyboardEvent);
defineGlobal("HTMLElement", window.HTMLElement);
defineGlobal("SVGElement", window.SVGElement);
defineGlobal("Element", window.Element);
defineGlobal("Node", window.Node);
defineGlobal("MutationObserver", window.MutationObserver);
defineGlobal("getComputedStyle", window.getComputedStyle.bind(window));
defineGlobal("requestAnimationFrame", (cb) => setTimeout(() => cb(Date.now()), 0));
defineGlobal("cancelAnimationFrame", (id) => clearTimeout(id));

if (!("navigator" in globalThis)) {
  defineGlobal("navigator", window.navigator);
}

if (typeof window.matchMedia !== "function") {
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  });
}

if (typeof globalThis.IntersectionObserver !== "function") {
  globalThis.IntersectionObserver = class IntersectionObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  };
}
