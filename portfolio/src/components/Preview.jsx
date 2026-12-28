import {
  CalendarDays,
  FileText,
  Smartphone,
  Check,
  Boxes,
  ArrowRight,
} from "lucide-react";

// Illustrative interfaces use fictional content, never internal screens.
export default function Preview({ project }) {
  const name = project.name;
  if (project.repo === "rubik-solver")
    return (
      <div className="art cube" aria-hidden="true">
        <img src="/cube.webp" alt="" loading="lazy" />
      </div>
    );
  const mobile = ["SIM-RT", "Dishub Trayek", "Aspira SATSET"].includes(name);
  const doc = name === "AOPDF";
  const event = name === "Eventurer";
  const Icon = event
    ? CalendarDays
    : doc
      ? FileText
      : mobile
        ? Smartphone
        : Boxes;
  return (
    <div
      className={
        "art " +
        (event ? "event" : mobile ? "mobile" : doc ? "document" : "alternate")
      }
      aria-hidden="true"
    >
      <div className="screen">
        <div className="chrome">
          <i />
          <i />
          <i />
          <strong>{name}</strong>
        </div>
        <div className="screenbody">
          <div className="side">
            <Icon />
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className="panel">
            <strong>
              {event
                ? "Event overview"
                : doc
                  ? "Review document"
                  : mobile
                    ? "Welcome back"
                    : project.type}
            </strong>
            {doc ? (
              <div className="sheet">
                <b>Project proposal</b>
                <i />
                <i />
                <i />
                <i />
                <i />
                <span>Approved ✓</span>
              </div>
            ) : (
              <>
                <div className="metric">
                  {event ? "Design Summit" : mobile ? name : "Overview"}
                  <ArrowRight />
                </div>
                <div className="bars">
                  {[31, 42, 32, 60, 46, 75, 65, 82, 94, 76, 88, 100].map(
                    (v, i) => (
                      <i style={{ height: v + "%" }} key={i} />
                    ),
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      <div className="ticket">
        <Check />
        {event ? "Checked in" : doc ? "Signed" : mobile ? "Synced" : "Complete"}
      </div>
    </div>
  );
}
