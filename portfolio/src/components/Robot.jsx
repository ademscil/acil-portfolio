import { useRef, useEffect, useState } from "react";
import { Pause, Play, Orbit, Hand, Rotate3D } from "lucide-react";
import gsap from "gsap";

export default function Robot({ clock }) {
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(
    () => !window.matchMedia("(prefers-reduced-motion: no-preference)").matches,
  );
  const canvas = useRef(null);
  const controls = useRef(null);

  useEffect(() => {
    let alive = true,
      cleanup;
    const el = canvas.current;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = (e) => setPaused(e.matches);
    preference.addEventListener?.("change", sync);
    import("../scene")
      .then(({ createScene }) => {
        if (!alive) return;
        const scene = createScene(el);
        if (!scene) return;
        let t = 0,
          last = 0,
          frame,
          visible = true,
          stopped = true,
          mode = 0,
          drag,
          rotation;
        const aim = { x: 0, y: 0 };
        const gaze = { x: 0, y: 0 };
        const view = { x: 6, y: -26 };
        function paint() {
          scene.draw(
            view.x + (stopped ? 0 : Math.sin(clock.current * Math.PI) * 17),
            view.y +
              (stopped ? 0 : clock.current * 360) +
              gaze.x * 9 +
              Math.sin(t * 0.95) * 5,
            t,
            gaze.x,
            gaze.y,
          );
        }
        function tick(now) {
          if (now - last > 32) {
            t += Math.min((now - last) / 1000, 0.05);
            last = now;
            gaze.x += (aim.x - gaze.x) * 0.11;
            gaze.y += (aim.y - gaze.y) * 0.11;
            paint();
          }
          frame = requestAnimationFrame(tick);
        }
        function schedule() {
          cancelAnimationFrame(frame);
          if (!stopped && visible && !document.hidden)
            frame = requestAnimationFrame(tick);
        }
        function watch(e) {
          if (stopped || !visible || drag || e.pointerType === "touch") return;
          const box = el.getBoundingClientRect();
          aim.x = gsap.utils.clamp(
            -1,
            1,
            ((e.clientX - box.left) / box.width) * 2 - 1,
          );
          aim.y = gsap.utils.clamp(
            -1,
            1,
            ((e.clientY - box.top) / box.height) * 2 - 1,
          );
        }
        function move(x, y) {
          rotation?.kill();
          view.x = gsap.utils.clamp(-55, 55, view.x + y);
          view.y += x;
          paint();
        }
        el.onpointerdown = (e) => {
          el.setPointerCapture(e.pointerId);
          drag = e;
        };
        el.onlostpointercapture = () => {
          drag = null;
        };
        el.onpointermove = (e) => {
          if (!drag || drag.pointerId !== e.pointerId) return;
          move(
            (e.clientX - drag.clientX) * 0.55,
            (e.clientY - drag.clientY) * 0.42,
          );
          drag = e;
        };
        el.onkeydown = (e) => {
          const step = {
            ArrowRight: [14, 0],
            ArrowLeft: [-14, 0],
            ArrowUp: [0, -10],
            ArrowDown: [0, 10],
          }[e.key];
          if (step) {
            e.preventDefault();
            move(...step);
          }
        };
        const resize = new ResizeObserver(() => {
          scene.resize();
          paint();
        });
        const observer = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          schedule();
        });
        scene.pose(0);
        scene.resize();
        paint();
        resize.observe(el);
        observer.observe(el);
        window.addEventListener("pointermove", watch);
        document.addEventListener("visibilitychange", schedule);
        controls.current = {
          pause(value) {
            stopped = value;
            if (value) rotation?.kill();
            schedule();
          },
          spin() {
            if (stopped) {
              move(90, 0);
              return;
            }
            rotation?.kill();
            rotation = gsap.to(view, {
              y: "+=360",
              x: 6,
              ease: "power3.inOut",
              duration: 1.25,
            });
          },
          pose() {
            mode = (mode + 1) % 3;
            scene.pose(mode);
            rotation?.kill();
            const target = { x: [6, 1, 13][mode], y: [-26, -14, 25][mode] };
            view.y = (((view.y % 360) + 540) % 360) - 180;
            if (stopped) Object.assign(view, target);
            else
              rotation = gsap.to(view, {
                ...target,
                duration: 0.72,
                ease: "back.out(1.6)",
              });
            paint();
          },
        };
        setReady(true);
        cleanup = () => {
          controls.current = null;
          cancelAnimationFrame(frame);
          rotation?.kill();
          resize.disconnect();
          observer.disconnect();
          window.removeEventListener("pointermove", watch);
          document.removeEventListener("visibilitychange", schedule);
          el.onpointerdown =
            el.onlostpointercapture =
            el.onpointermove =
            el.onkeydown =
              null;
          scene.dispose();
        };
      })
      .catch(() => {
        if (alive) setReady(false);
      });
    return () => {
      alive = false;
      cleanup?.();
      preference.removeEventListener?.("change", sync);
    };
  }, [clock]);
  useEffect(() => {
    controls.current?.pause(paused);
  }, [paused, ready]);
  return (
    <figure className={paused ? "paused" : ""}>
      <div className="stage">
        {!ready && (
          <img
            className="poster"
            src="/robot.webp"
            alt="Developer robot floating in space"
          />
        )}
        <canvas
          ref={canvas}
          aria-hidden={!ready}
          tabIndex={ready ? 0 : -1}
          aria-label="Developer robot. Drag or use arrow keys to rotate."
        />
      </div>
      <figcaption>
        {ready && (
          <>
            <span className="hint">
              <Rotate3D size={17} /> Drag to rotate
            </span>
            <button
              aria-label="Change pose"
              title="Change pose"
              onClick={() => controls.current.pose()}
            >
              <Hand />
            </button>
            <button
              aria-label="Rotate robot"
              title="Rotate robot"
              onClick={() => controls.current.spin()}
            >
              <Orbit />
            </button>
          </>
        )}
        <button
          aria-label={paused ? "Play motion" : "Pause motion"}
          title={paused ? "Play motion" : "Pause motion"}
          onClick={() => setPaused(!paused)}
        >
          {paused ? <Play /> : <Pause />}
        </button>
      </figcaption>
    </figure>
  );
}
