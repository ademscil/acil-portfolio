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
  const motion = process.env.TEST_MOTION === "1";
  window.matchMedia = (query) => ({
    matches: query.includes(motion ? "no-preference" : ": reduce)"),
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
    NodeList: window.NodeList,
    HTMLCollection: window.HTMLCollection,
    Element: window.Element,
    SVGElement: window.SVGElement,
    HTMLElement: window.HTMLElement,
    getComputedStyle: window.getComputedStyle.bind(window),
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
    assert.equal(!!find("figure.paused"), motion);
    await click("figure button");
    assert.equal(!!find("figure.paused"), !motion);
    window.scrollY = 330;
    window.dispatchEvent(new window.Event("scroll"));
    await wait();
    assert.equal(
      Number(find(".headline b").style.getPropertyValue("--fade")) < 1,
      motion,
    );
    window.scrollY = 0;
    window.dispatchEvent(new window.Event("scroll"));
    await wait();
    assert.equal(find(".headline b").style.getPropertyValue("--fade"), "1");
    await click(".actions button");
    assert.ok(find("dialog[open] form"));
    await click("dialog[open] .close");
    await click(".menu");
    assert.ok(find("nav.open"));
    await click('nav a[href="#projects"]');
    assert.equal(find("nav.open"), null);
    assert.equal(all("#projects img,#projects .art").length, 0);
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

test("scroll animation is reversible even after a direct jump", async () => {
  const { heroSequence } = await import("./src/sequence.js");
  const { timeline, scene, letters } = heroSequence();
  timeline.seek(400);
  const mid = scene.orbit;
  assert.ok(mid > 0 && mid < 1);
  assert.ok(letters[4].split > letters[0].split);
  timeline.seek(timeline.duration);
  assert.equal(scene.orbit, 1);
  assert.equal(scene.wave, 1);
  timeline.seek(400);
  assert.equal(scene.orbit, mid);
  timeline.seek(0);
  assert.ok(letters.every((letter) => letter.split === 0));
  assert.equal(scene.zoom, 0);
  timeline.revert();
});
