import { useEffect, useRef } from "react";
import { journey, positionAt, stops } from "../sequence";

const frames = ["orbit", "satellite", "earth", "descent", "avenue", "workspace", "jakarta"];

export default function Landscape({ paused }) {
  const sky = useRef(null);
  useEffect(() => {
    const root = sky.current;
    const views = [...root.querySelectorAll("img")];
    let fallback = 0;
    const chapter = stops.map((id) => document.getElementById(id));
    const { view, timeline } = journey();
    let scene,
      frame,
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
      scene?.render(view, time, x, y);
    }
    function scroll() {
      movingUntil = performance.now() + 140;
      const progress =
        window.scrollY <= 0 ? 0 : positionAt(window.scrollY, offsets);
      timeline.seek((paused ? Math.round(progress) : progress) * 1000);
      root.style.setProperty("--depth", paused ? 1 : view.zoom);
      root.style.setProperty("--shade", view.shade);
      const base = Math.floor(view.travel);
      // Hold each composition through the first third, then dissolve into the next.
      const t = Math.max(0, (view.travel - base - 0.32) / 0.68);
      const mix = t * t * (3 - 2 * t);
      const ready = (image) => image?.complete && image.naturalWidth > 0;
      if (ready(views[base])) fallback = base;
      views.forEach((image, index) => {
        const distance = index - base;
        if ((distance === 0 || (distance === 1 && progress > 0.05)) &&
            !image.hasAttribute("src")) image.src = "/" + frames[index] + ".webp";
        const waiting = !ready(views[base]) && ready(views[fallback]);
        image.style.opacity = waiting
          ? Number(index === fallback)
          : distance === 0 ? 1 : distance === 1 && ready(image) ? mix : 0;
      });
      document.documentElement.style.setProperty("--read", progress / 6);
      document
        .getElementById("home")
        .style.setProperty("--exit", paused ? 0 : Math.min(1, progress * 1.35));
      if (paused) render(0);
    }
    function measure() {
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
    // Avoid drawing two WebGL scenes while the playground covers the landscape.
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
    if (canvas.getContext("webgl2", { alpha: true, antialias: true })) {
      import("../landscape")
        .then(({ createLandscape }) => {
          if (!alive) return;
          scene = createLandscape(canvas);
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
      <canvas />
    </figure>
  );
}
