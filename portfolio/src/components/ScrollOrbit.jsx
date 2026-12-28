import { useEffect, useRef } from "react";
import { heroSequence } from "../sequence";

// A lightweight 2D particle layer shares the robot's scroll clock.
function drawOrbit(ctx, w, h, progress, wave) {
  ctx.clearRect(0, 0, w, h);
  if (!progress || progress >= 1) return;
  const tau = 2 * Math.PI;
  const count = w < 750 ? 144 : 320;
  const alpha = Math.sin(progress * Math.PI);
  for (let i = 0; i < count; i++) {
    const u = i / count;
    const angle = tau * (u * 3 + progress * 0.7);
    const radius = (0.17 + 0.32 * u) * Math.min(w, h);
    const x0 = w * 0.47 + Math.cos(angle) * radius * 1.6;
    const y0 =
      h * 0.48 + Math.sin(angle) * radius * 0.64 - (x0 - w * 0.47) * 0.28;
    const x = x0 * (1 - wave) + w * u * wave;
    const y =
      y0 * (1 - wave) +
      wave *
        h *
        (0.74 +
          0.085 * Math.sin(tau * (u * 2 + progress)) +
          0.055 * Math.cos(i * 2.4));
    ctx.fillStyle = i % 5 ? "#bca7ff" : "#effdff";
    ctx.globalAlpha = alpha * (0.3 + (0.65 * (i % 11)) / 10);
    ctx.beginPath();
    ctx.arc(x, y, (i % 7 === 0 ? 2 : 1) * (0.7 + alpha * 0.65), 0, tau);
    ctx.fill();
  }
}

export default function ScrollOrbit({ clock }) {
  const surface = useRef(null);
  useEffect(() => {
    const el = surface.current;
    const root = el.closest("#home");
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const letters = [...root.querySelectorAll(".headline b")];
    const { timeline, scene, letters: channels } = heroSequence();
    const ctx = el.getContext("2d");
    let frame = 0,
      prev = -1,
      w = 0,
      h = 0;
    function update() {
      frame = 0;
      const paused = !motion.matches || root.querySelector(".paused");
      const p = paused
        ? 0
        : Math.min(
            1,
            Math.max(
              0,
              window.scrollY /
                Math.min(window.innerHeight * 0.92, h || window.innerHeight),
            ),
          );
      if (p === prev) return;
      prev = p;
      timeline.seek(p * timeline.duration);
      clock.current = scene.orbit;
      root.style.setProperty("--zoom", 1 + scene.zoom * 0.48);
      root.style.setProperty("--lift", scene.flight * -7 + "vh");
      root.style.setProperty("--shrink", 1 - scene.zoom * 0.24);
      letters.forEach((letter, i) => {
        const k = channels[i].split;
        const dir = i < 4 ? -1 : 1;
        letter.style.translate =
          dir * k * 26 + "vw " + (i % 2 ? 1 : -1) * k * 9 + "vh";
        letter.style.rotate = dir * k * (12 + i * 3) + "deg";
        letter.style.setProperty("--fade", 1 - k);
      });
      if (ctx) drawOrbit(ctx, w, h, p, scene.wave);
    }
    function request() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function size() {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      w = el.clientWidth;
      h = el.clientHeight;
      el.width = Math.max(1, w * ratio);
      el.height = Math.max(1, h * ratio);
      ctx?.setTransform(ratio, 0, 0, ratio, 0, 0);
      prev = -1;
      request();
    }
    const observer = new MutationObserver(request);
    observer.observe(root.querySelector("figure"), {
      attributes: true,
      attributeFilter: ["class"],
    });
    size();
    motion.addEventListener?.("change", request);
    window.addEventListener("resize", size);
    window.addEventListener("scroll", request, { passive: true });
    return () => {
      observer.disconnect();
      motion.removeEventListener?.("change", request);
      window.removeEventListener("resize", size);
      window.removeEventListener("scroll", request);
      cancelAnimationFrame(frame);
      timeline.revert();
    };
  }, [clock]);
  return <canvas className="orbit-dust" ref={surface} aria-hidden="true" />;
}
