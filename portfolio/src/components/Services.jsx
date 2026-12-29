import { ArrowUpRight, ArrowRight } from "lucide-react";
const offerings = [
  [
    "Websites & web apps",
    "Give customers a way to book, order or register. Give your team a dashboard to manage it.",
  ],
  [
    "Mobile development",
    "Help field teams find routes, collect information and access records on Android, even with limited connectivity.",
  ],
  [
    "APIs & automation",
    "Connect orders, payments and reports so your team enters information once.",
  ],
];
export default function Services({ talk }) {
  return (
    <section id="services" className="chapter wrap">
      <div className="kicker">02 &nbsp; / &nbsp; Services</div>
      <h2>
        What I <i>build</i>
      </h2>
      <div className="services">
        {offerings.map(([title, body]) => (
          <button key={title} onClick={() => talk(title)}>
            <strong>
              {title} <ArrowUpRight />
            </strong>
            <span>{body}</span>
          </button>
        ))}
      </div>
      <div className="scenes">
        <span>
          03 <em>/ 07</em>
        </span>{" "}
        Earth at night{" "}
        <a href="#experience" aria-label="Next scene, descent">
          <ArrowRight />
        </a>
      </div>
    </section>
  );
}
