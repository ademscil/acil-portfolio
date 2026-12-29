import { createTimeline } from "animejs";

// Map the measured chapter positions to a reversible seven-stop camera track.
// Measurements are refreshed when projects or disclosures change the page height.
export const stops = [
  "home",
  "projects",
  "services",
  "experience",
  "about",
  "questions",
  "contact",
];
export function positionAt(y, offsets) {
  for (let i = 1; i < offsets.length; i++) {
    if (y < offsets[i])
      return (
        i -
        1 +
        Math.max(
          0,
          (y - offsets[i - 1]) / Math.max(1, offsets[i] - offsets[i - 1]),
        )
      );
  }
  return offsets.length - 1;
}
export function journey() {
  const view = { zoom: 1, desk: 0, night: 0, shade: 0, travel: 0 };
  const timeline = createTimeline({ autoplay: false });
  const move = (start, end, values) =>
    timeline.add(
      view,
      { ...values, duration: (end - start) * 1000, ease: "inOutSine" },
      start * 1000,
    );
  timeline.add(view, { travel: 6, duration: 6000, ease: "linear" }, 0);
  move(0, 1, { zoom: 1.24, shade: 0.68 });
  move(1, 1.95, { zoom: 1, desk: 1 });
  move(1.55, 2, { shade: 0.24 });
  move(2, 3, { zoom: 1.23, shade: 0.72 });
  move(3, 3.85, { zoom: 1.08, shade: 0.58 });
  move(3.85, 5, { night: 1, zoom: 1.24 });
  move(4, 5, { shade: 0.72 });
  move(5, 6, { zoom: 1, shade: 0.04 });
  return { timeline, view };
}
