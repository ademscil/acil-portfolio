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
  const view = { zoom: 1, shade: 0, travel: 0 };
  const timeline = createTimeline({ autoplay: false });
  const move = (start, end, values) =>
    timeline.add(
      view,
      { ...values, duration: (end - start) * 1000, ease: "inOutSine" },
      start * 1000,
    );
  timeline.add(view, { travel: 6, duration: 6000, ease: "linear" }, 0);
  // Approach each scene, then ease back as the next chapter comes into view.
  const shades = [0, 0.32, 0.44, 0.38, 0.58, 0.34, 0.13];
  for (let i = 1; i < stops.length; i++) {
    move(i - 1, i - 0.38, { zoom: i % 2 ? 1.14 : 1.09 });
    move(i - 0.38, i, { zoom: 1 });
    move(i - 1, i, { shade: shades[i] });
  }
  return { timeline, view };
}
