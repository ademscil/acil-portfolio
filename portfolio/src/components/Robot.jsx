import { useRef, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Rotate3D } from "lucide-react";
import gsap from "gsap";

const names = ["Coding", "Hello!", "Focus"];

export default function Robot() {
  const [pose, setPose] = useState(0);
  const [ready, setReady] = useState(false);
  const canvas = useRef(null);
  const renderer = useRef(null);
  useEffect(
    () => () => {
      renderer.current?.dispose();
      renderer.current = null;
    },
    [],
  );
  useEffect(() => {
    let active = true,
      cleanup;
    const el = canvas.current;
    import("../scene")
      .then(({ createScene }) => {
        if (!active) return;
        const scene = (renderer.current ??= createScene(el));
        if (!scene) return;
        scene.pose(pose);
        const angles = { x: [8, 4, 14][pose], y: [-29, -16, 24][pose] };
        const paint = () => scene.draw(angles.x, angles.y);
        const resize = new ResizeObserver(() => scene.resize());
        resize.observe(el);
        scene.resize();
        paint();
        setReady(true);
        const intro = gsap.matchMedia();
        intro.add("(prefers-reduced-motion: no-preference)", () => {
          gsap.from(angles, {
            y: angles.y - 44,
            x: angles.x + 25,
            duration: 1.35,
            ease: "power3.out",
            onUpdate: paint,
          });
        });
        function move(dx, dy) {
          gsap.killTweensOf(angles);
          angles.y += dx;
          angles.x += dy;
          paint();
        }
        let last;
        el.onpointerdown = (e) => {
          el.setPointerCapture(e.pointerId);
          last = e;
        };
        el.onpointermove = (e) => {
          if (!last || !el.hasPointerCapture(e.pointerId)) return;
          move(
            (e.clientX - last.clientX) * 0.48,
            (e.clientY - last.clientY) * 0.48,
          );
          last = e;
        };
        el.onkeydown = (e) => {
          const delta = {
            ArrowRight: [12, 0],
            ArrowLeft: [-12, 0],
            ArrowUp: [0, -12],
            ArrowDown: [0, 12],
          }[e.key];
          if (delta) {
            e.preventDefault();
            move(...delta);
          }
        };
        cleanup = () => {
          intro.revert();
          resize.disconnect();
          el.onpointerdown = el.onpointermove = el.onkeydown = null;
        };
      })
      .catch(() => setReady(false));
    return () => {
      active = false;
      cleanup?.();
    };
  }, [pose]);
  return (
    <figure>
      <div className="stage">
        <i />
        <i />
        <i />
        <i />
        {!ready && (
          <img
            className="poster"
            src="/robot.webp"
            alt="Developer robot with headphones and laptop"
          />
        )}
        <canvas
          ref={canvas}
          tabIndex={ready ? 0 : -1}
          aria-label={names[pose] + ". Drag or use arrow keys to rotate."}
        />
      </div>
      <figcaption>
        <span aria-live="polite">
          Pose 0{pose + 1} <b>/</b> {names[pose]}
        </span>
        {ready && (
          <>
            <span className="hint">
              <Rotate3D size={16} /> Drag to rotate
            </span>
            <div>
              <button
                aria-label="Previous pose"
                onClick={() => setPose((pose + 2) % 3)}
              >
                <ArrowLeft />
              </button>
              <button
                aria-label="Next pose"
                onClick={() => setPose((pose + 1) % 3)}
              >
                <ArrowRight />
              </button>
            </div>
          </>
        )}
      </figcaption>
    </figure>
  );
}
