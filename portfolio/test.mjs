import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import { createHash } from "node:crypto";

test("Vanta Rift registered sources and published assets are byte-exact", () => {
  const { files } = JSON.parse(readFileSync("vanta-source.json", "utf8"));
  assert.equal(Object.keys(files).length, 13);
  for (const [path, hash] of Object.entries(files)) {
    const paths = path.startsWith("public/")
      ? [path, path.replace(/^public\//, "dist/")]
      : [path];
    for (const file of paths) {
      assert.equal(createHash("sha256").update(readFileSync(file)).digest("hex"), hash, file);
    }
  }
});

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
  // jsdom has no layout engine. Supply stable document coordinates for the camera.
  const sectionY = {
    home: 0,
    projects: 900,
    services: 2480,
    experience: 3410,
    about: 4280,
    questions: 5290,
    contact: 6080,
  };
  Object.defineProperty(document.documentElement, "scrollHeight", {
    value: 6000 + window.innerHeight,
  });
  const bounds = window.HTMLElement.prototype.getBoundingClientRect;
  window.HTMLElement.prototype.getBoundingClientRect = function () {
    if (Object.hasOwn(sectionY, this.id))
      return { ...bounds.call(this), top: sectionY[this.id] - window.scrollY };
    return bounds.call(this);
  };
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
    assert.equal(all(".bio-actions > *").length, 1);
    assert.ok(find(".bio-actions .resume"));
    assert.equal(all("main section.chapter").length, 5);
    assert.equal(all("#questions details").length, 6);
    assert.equal(find("figure img").getAttribute("src"), "/orbit.webp");
    await click(".motion-toggle");
    assert.equal(!!find(".landscape.paused"), motion);
    await click(".motion-toggle");
    assert.equal(!!find(".landscape.paused"), !motion);
    assert.equal(
      find(".landscape img:nth-child(2)").hasAttribute("src"),
      false,
    );
    window.scrollY = 2400;
    window.dispatchEvent(new window.Event("scroll"));
    assert.equal(find(".landscape img:nth-child(3)").style.opacity, "1");
    assert.equal(
      find(".landscape img:nth-child(5)").hasAttribute("src"),
      false,
    );
    assert.match(find(".portrait time").textContent, /^\d{2}:\d{2} WIB$/);
    assert.equal(all(".landscape img").length, 7);
    window.scrollY = 6000;
    window.dispatchEvent(new window.Event("scroll"));
    assert.equal(
      find(".landscape img:last-of-type").getAttribute("src"),
      "/jakarta.webp",
    );
    window.scrollY = 0;
    window.dispatchEvent(new window.Event("scroll"));
    assert.equal(find(".landscape img:last-of-type").style.opacity, "0");
    await click(".map-trigger");
    assert.equal(all("dialog[open] .destinations a").length, 7);
    await click("dialog[open] .close");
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

test("every portal expands to cover the viewport without exposing image edges", async () => {
  const { passage, frames, stops } = await import("./src/sequence.js");
  assert.equal(frames.length, stops.length);
  for (const [w, h] of [[390, 820], [1366, 820], [2560, 1080]]) {
    for (let i = 0; i < frames.length - 1; i++) {
      let previous = 0;
      for (let step = 0; step < 100; step++) {
        const { x, y, radius, panX, panY } = passage(i + step / 100, w, h);
        assert.ok(radius >= previous);
        assert.ok(panX <= Math.max(0, x - radius));
        assert.ok(panY >= Math.min(0, y + radius - h));
        previous = radius;
      }
      assert.ok(previous >= Math.hypot(w, h) / 2);
    }
  }
});

test("scroll progresses through all seven chapters and reverses after a jump", async () => {
  const { journey, positionAt, stops } = await import("./src/sequence.js");
  const { timeline, view } = journey();
  const layout = [0, 820, 2400, 3330, 4200, 5210, 6000];
  const states = [];
  assert.equal(stops.length, layout.length);
  for (let y = 0; y <= 6000; y += 50) {
    const progress = positionAt(y, layout);
    timeline.seek(progress * 1000);
    assert.ok(Math.abs(view.travel - progress) < 0.001);
    states.push([view.zoom, view.travel, view.shade]);
  }
  assert.equal(view.travel, 6);
  for (let n = states.length - 1; n >= 0; n--) {
    timeline.seek(positionAt(n * 50, layout) * 1000);
    assert.deepEqual([view.zoom, view.travel, view.shade], states[n]);
  }
  assert.equal(view.travel, 0);
  assert.equal(view.zoom, 1);
  assert.equal(positionAt(2400, layout), 2);
  assert.equal(positionAt(-20, layout), 0);
  assert.equal(positionAt(8000, layout), 6);
  timeline.revert();
});
