import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

test("production portfolio with WebGL disabled", async () => {
  const html = readFileSync("dist/index.html", "utf8");
  const { window } = new JSDOM(html, {
    url: "http://localhost/",
    pretendToBeVisual: true,
  });
  const { document } = window;
  window.matchMedia = () => ({
    matches: false,
    addListener() {},
    addEventListener() {},
  });
  window.HTMLCanvasElement.prototype.getContext = () => null;
  // jsdom does not implement native top-layer behavior. Test dialog content only.
  window.HTMLDialogElement.prototype.showModal ??= function () {
    this.open = true;
  };
  window.HTMLDialogElement.prototype.close ??= function () {
    this.open = false;
  };
  Object.assign(globalThis, {
    window,
    FormData: window.FormData,
    document,
    location: window.location,
    // Resolve Vite module preloads against the production build.
    fetch: async (url) => {
      const asset = new URL(url, window.location);
      assert.equal(asset.origin, window.location.origin);
      return new Response(readFileSync("dist" + asset.pathname));
    },
    MutationObserver: window.MutationObserver,
    requestAnimationFrame: window.requestAnimationFrame,
    cancelAnimationFrame: window.cancelAnimationFrame,
  });
  const find = (selector) => document.querySelector(selector);
  const all = (selector) => Array.from(document.querySelectorAll(selector));
  const wait = () => new Promise((resolve) => setTimeout(resolve, 30));
  const click = async (selector) => {
    find(selector).click();
    await wait();
  };
  try {
    await import("./dist" + find("script[type=module]").getAttribute("src"));
    await wait();
    assert.ok(find("img.poster"));
    await click("figure button");
    assert.ok(find("figure:not(.paused)"));
    await click("figure button");
    assert.ok(find("figure.paused"));
    await click(".actions button");
    assert.ok(find("dialog[open] form"));
    await click("dialog[open] .close");
    await click(".menu");
    assert.ok(find("nav.open"));
    await click('nav a[href="#projects"]');
    assert.equal(find("nav.open"), null);
    await click(".more");
    assert.equal(all(".project").length, 13);
    await click(".filters button:last-child");
    await click(".more");
    assert.ok(
      all(".project").every((p) => p.textContent.includes("Independent")),
    );
    await click(".project");
    assert.equal(find("dialog[open] h2").textContent, "SIM-RT");
    await click("dialog[open] .close");
    await click(".project");
    await click("dialog[open] .primary");
    assert.match(find("dialog[open] .topic").textContent, /SIM-RT/);
    await click("dialog[open] .close");
    await click(".services button");
    assert.equal(
      find("dialog[open] .topic").textContent,
      "Websites & web apps",
    );
    await click("dialog[open] .close");
    await click(".resume");
    for (const link of all("dialog[open] a")) {
      assert.deepEqual(
        readFileSync("dist" + link.pathname),
        readFileSync("../" + link.download),
      );
    }
    assert.equal(all("dialog[open] a").length, 2);
    await click("dialog[open] .close");
    await click("header .dark");
    assert.equal(find("dialog[open] form").checkValidity(), false);
    await click("form button");
    assert.equal(all("label small").length, 3);
    find('[name="from_name"]').value = "Example";
    find('[name="from_email"]').value = "test@example.com";
    find("textarea").value = "Example project";
    let resolveSend;
    let request;
    globalThis.fetch = (endpoint, options) => {
      request = { endpoint, body: JSON.parse(options.body) };
      return new Promise((resolve) => {
        resolveSend = resolve;
      });
    };
    await click("form button");
    assert.equal(request.endpoint, "https://api.web3forms.com/submit");
    assert.equal(request.body.message, "Example project");
    assert.equal(find("form button").disabled, true);
    assert.ok(find(".notice .spin"));
    resolveSend(new Response(null, { status: 503 }));
    await wait();
    assert.ok(find('[role="alert"]'));
    assert.equal(find("textarea").value, "Example project");
    await click("form button");
    resolveSend(Response.json({ success: true }));
    await wait();
    assert.ok(find(".notice.success"));
    assert.equal(find("dialog[open] form"), null);
    await click("dialog[open] .close");
    await click(".copy");
    assert.ok(find(".toast"));
  } finally {
    window.close();
  }
});
