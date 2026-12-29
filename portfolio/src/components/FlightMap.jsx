import { useRef, useState } from "react";
import { Compass, X, ArrowUpRight } from "lucide-react";
import { frames, stops } from "../sequence";
import "./flight.css";

const labels = ["Home", "Selected work", "Services", "Experience", "About", "FAQ", "Contact"];
const places = ["In orbit", "Satellite", "Earth at night", "Reentry", "City lights", "After hours", "Jakarta"];

export default function FlightMap() {
  const map = useRef(null);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="map-trigger" aria-haspopup="dialog" onClick={() => {
        setActive(0);
        setOpen(true);
        map.current.showModal();
      }}>
        <Compass /> Flight map
      </button>
      <dialog ref={map} className="flight" aria-label="Flight map" onClose={() => setOpen(false)}>
        <button className="close" aria-label="Close flight map" onClick={() => map.current.close()}><X /></button>
        {open && frames.map((frame, i) => (
          <img key={frame} className={i === active ? "visible" : ""} src={`/${frame}.webp`} alt="" />
        ))}
        <h2><Compass /> Flight map</h2>
        <div className="destinations">
          {stops.map((id, i) => (
            <a key={id} href={`#${id}`} data-current={active === i}
              onFocus={() => setActive(i)} onPointerEnter={() => setActive(i)}
              onClick={() => map.current.close()}>
              <span>0{i + 1}</span>{labels[i]}<ArrowUpRight />
            </a>
          ))}
        </div>
        <div className="destination-name" aria-hidden="true">
          <span>0{active + 1} / 07</span> {places[active]}
        </div>
      </dialog>
    </>
  );
}
