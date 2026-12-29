import { useEffect, useRef } from "react";
import { journey, positionAt, stops, frames, passage } from "../sequence";

export default function Landscape({ paused }) {
  const sky = useRef(null);
  useEffect(() => {
    const root = sky.current;
    const views = [...root.querySelectorAll("img")];
    const rim = root.querySelector(".gate-rim");
    const ready = (image) => image?.complete && image.naturalWidth > 0;
    let fallback = 0;
    const chapter = stops.map((id) => document.getElementById(id));
    const { view, timeline } = journey();
    let scene,
      portal,
      frame,
      width,
      height,
      alive = true,
      offsets = [],
      time = 0,
      movingUntil = 0,
      last = 0,
      x = 0,
      y = 0,
      px = 0,
      py = 0;
    function render(now) {
      if (!alive || document.hidden || document.querySelector("dialog[open]"))
        return;
      if (!paused) frame = requestAnimationFrame(render);
      // Match the display while scrubbing, save GPU time when idle.
      if (!paused && now > movingUntil && now - last < 32) return;
      if (!paused) time += Math.min(50, now - last) / 1000;
      last = now;
      x += (px - x) * 0.065;
      y += (py - y) * 0.065;
      scene?.render(view, portal, time, x, y);
    }
    function scroll() {
      movingUntil = performance.now() + 140;
      const progress =
        window.scrollY <= 0 ? 0 : positionAt(window.scrollY, offsets);
      timeline.seek((paused ? Math.round(progress) : progress) * 1000);
      root.style.setProperty("--depth", paused ? 1 : view.zoom);
      root.style.setProperty("--shade", view.shade);
      const base = Math.floor(view.travel);
      const next = views[base + 1];
      if (!views[base].hasAttribute("src")) views[base].src = "/" + frames[base] + ".webp";
      if (next && progress > 0.015 && !next.hasAttribute("src"))
        next.src = "/" + frames[base + 1] + ".webp";
      const waiting = !ready(views[base]) && ready(views[fallback]);
      portal = !paused && !waiting && ready(next)
        ? passage(view.travel, width, height)
        : null;
      rim.hidden = Boolean(scene) || !portal?.radius;
      if (!rim.hidden) {
        rim.style.width = 2 * portal.radius + "px";
        rim.style.transform = `translate(${portal.x - portal.radius}px, ${portal.y - portal.radius}px)`;
      }
      if (ready(views[base])) fallback = base;
      views.forEach((image, index) => {
        const reveal = image === next && portal?.radius > 0;
        image.style.opacity = Number(reveal || index === (waiting ? fallback : base));
        image.style.transform = reveal ? `translate3d(${portal.panX}px, ${portal.panY}px, 0)` : "";
        image.style.clipPath = reveal
          ? `circle(${portal.radius}px at ${portal.x - portal.panX}px ${portal.y - portal.panY}px)`
          : "";
        image.style.filter = reveal && portal.hero
          ? `brightness(${1 + 0.68 * Math.sin(Math.PI * portal.t)})` : "";
      });
      document.documentElement.style.setProperty("--read", progress / 6);
      document
        .getElementById("home")
        .style.setProperty("--exit", paused ? 0 : Math.min(1, progress * 2.4));
      if (paused) render(0);
    }
    function measure() {
      width = root.clientWidth || window.innerWidth;
      height = root.clientHeight || window.innerHeight;
      const end = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      offsets = chapter.map((s, i) =>
        i === 0
          ? 0
          : i === chapter.length - 1
            ? end
            : Math.min(
                end - 1,
                Math.max(
                  i,
                  s.getBoundingClientRect().top + window.scrollY - 80,
                ),
              ),
      );
      scene?.resize();
      scroll();
    }
    function pointer(e) {
      px = (e.clientX / window.innerWidth) * 2 - 1;
      py = 1 - (e.clientY / window.innerHeight) * 2;
    }
    function resume() {
      cancelAnimationFrame(frame);
      if (!document.hidden && scene) render(performance.now());
    }
    // Suspend the flight while a dialog covers the scene.
    const modals = new MutationObserver(resume);
    document
      .querySelectorAll("dialog")
      .forEach((el) =>
        modals.observe(el, { attributes: true, attributeFilter: ["open"] }),
      );
    views.forEach((image) => image.addEventListener("load", scroll));
    measure();
    const size = window.ResizeObserver ? new ResizeObserver(measure) : null;
    size?.observe(document.body);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", scroll, { passive: true });
    if (!paused) window.addEventListener("pointermove", pointer);
    document.addEventListener("visibilitychange", resume);
    const canvas = root.querySelector("canvas");
    if (!paused && canvas.getContext("webgl2", { alpha: true, antialias: true })) {
      import("../landscape")
        .then(({ createLandscape }) => {
          if (!alive) return;
          scene = createLandscape(canvas);
          rim.hidden = true;
          resume();
        })
        .catch(() => {
          canvas.hidden = true;
        });
    }
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      size?.disconnect();
      modals.disconnect();
      views.forEach((image) => image.removeEventListener("load", scroll));
      document.removeEventListener("visibilitychange", resume);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("pointermove", pointer);
      timeline.revert();
      scene?.dispose();
    };
  }, [paused]);
  return (
    <figure
      className={"landscape" + (paused ? " paused" : "")}
      ref={sky}
      aria-hidden="true"
    >
      <img className="poster" fetchPriority="high" src="/orbit.webp" alt="" />
      {frames.slice(1).map((name) => <img className={name} key={name} alt="" />)}
      <span className="gate-rim" hidden />
      <canvas />
    </figure>
  );
}
