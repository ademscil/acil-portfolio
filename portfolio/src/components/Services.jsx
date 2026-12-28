import { createElement } from "react";
import { Globe, Smartphone, Workflow, ArrowUpRight } from "lucide-react";

const offerings = [
  [
    Globe,
    "Websites & web apps",
    "A landing page to win inquiries, a booking site, or a customer portal with its own admin dashboard.",
  ],
  [
    Smartphone,
    "Mobile development",
    "Android and cross-platform apps for customers or field teams, with offline access where it matters.",
  ],
  [
    Workflow,
    "APIs & automation",
    "Connect payments, orders and reporting across your tools. Replace repeat data entry with automated workflows.",
  ],
];
export default function Services({ talk }) {
  return (
    <section id="services">
      <h2>
        What I build<span>.</span>
      </h2>
      <div className="services">
        {offerings.map(([Icon, name, description]) => (
          <button key={name} onClick={() => talk(name)}>
            <div className="glyph">{createElement(Icon, { size: 34 })}</div>
            <h3>{name}</h3>
            <p>{description}</p>
            <span>
              Discuss a project <ArrowUpRight size={17} />
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
