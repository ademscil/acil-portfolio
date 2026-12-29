import { createRoot } from "react-dom/client";
import { VantaRiftLandingPage } from "@designcodeio/threeui";
import "@designcodeio/threeui/style.css";

export function Scene() {
  return (
    <div className="shader-frame">
      <VantaRiftLandingPage />
    </div>
  );
}

createRoot(document.getElementById("root")).render(<Scene />);
