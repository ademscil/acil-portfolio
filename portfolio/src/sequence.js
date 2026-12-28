import { createTimeline, stagger } from "animejs";

// All channels use the same playhead. Scrolling back to zero restores the hero.
export function heroSequence() {
  const scene = { zoom: 0, orbit: 0, flight: 0, wave: 0 };
  const letters = Array.from({ length: 9 }, () => ({ split: 0 }));
  const timeline = createTimeline({ autoplay: false });
  timeline
    .add(scene, { zoom: 1, duration: 1000, ease: "inOutQuad" }, 0)
    .add(
      letters,
      {
        split: 1,
        duration: 470,
        delay: stagger(32, { from: "center" }),
        ease: "inQuad",
      },
      0,
    )
    .add(scene, { orbit: 1, duration: 870, ease: "inOutCubic" }, 0)
    .add(scene, { flight: 1, duration: 950, ease: "outQuad" }, 0)
    .add(scene, { wave: 1, duration: 760, ease: "inOutSine" }, 240);
  return { scene, letters, timeline };
}
