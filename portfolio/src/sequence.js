import { createTimeline } from "animejs";

export const frames = ["orbit", "satellite", "earth", "descent", "avenue", "workspace", "jakarta"];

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

// Project a portal from a point in the departing scene to a full-screen opening.
// Both the CSS window and WebGL camera use CSS pixels, independent of device DPR.
export function passage(travel, width, height) {
  const index = Math.floor(travel);
  const offset = travel - index;
  const hero = index === 0;
  const start = hero ? 0.045 : 0.36;
  const t = Math.max(0, Math.min(1, (offset - start) / (0.94 - start)));
  const aim = Math.min(1, t * 1.5);
  const drift = 1 - aim * aim * (3 - 2 * aim);
  const side = index % 2 === 0 ? 1 : -1;
  const x = width * (0.5 + side * (width < 760 ? 0.115 : 0.24) * drift);
  const y = height * (0.5 + (hero ? -0.19 : 0.09) * drift);
  const edge = Math.hypot(width, height) * 0.5;
  const radius = edge * (0.29 * t + 0.9 * t ** 4);
  // Keep the satellite in the visor until the frame is wide enough to
  // see its orbit. Clamp the pan so the aperture never sees outside the image.
  const panX = hero ? Math.max(0, Math.min(x - width * 0.23, x - radius)) : 0;
  const panY = hero ? Math.min(0, Math.max(y - height * 0.63, y + radius - height)) : 0;
  return { x, y, radius, t, side, hero, panX, panY };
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
