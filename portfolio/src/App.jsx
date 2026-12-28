import { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import {
  ArrowDown,
  ArrowUpRight,
  ArrowUp,
  Download,
  Menu,
  X,
  MapPin,
  Plus,
} from "lucide-react";
import { projects, roles, skills, certificates } from "./data/profile";
import Robot from "./components/Robot";
import ContactModal from "./components/ContactModal";

const links = ["Home", "Projects", "Experience", "About"];
const github = "https://github.com/ademscil";
const email = "adamjuliansyahcv@gmail.com";

function Header({ contact }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("Home");
  const menu = useRef(null);
  const navigation = useRef(null);
  useEffect(() => {
    if (open) navigation.current.querySelector("a").focus();
  }, [open]);
  useEffect(() => {
    const sections = links.map((label) =>
      document.getElementById(label.toLowerCase()),
    );
    function update() {
      const section = sections.findLastIndex(
        (el) => el.getBoundingClientRect().top <= 140,
      );
      setActive(links[Math.max(0, section)]);
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setOpen(false);
          menu.current.focus();
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <div className="wrap bar">
        <a className="brand" href="#home" onClick={() => setOpen(false)}>
          <img src="/favicon.svg" alt="" /> Adam Juliansyah
        </a>
        <nav ref={navigation} className={open ? "open" : ""}>
          {links.map((label) => (
            <a
              key={label}
              href={"#" + label.toLowerCase()}
              onClick={() => setOpen(false)}
              aria-current={active === label ? "location" : undefined}
            >
              {label}
            </a>
          ))}
        </nav>
        <button
          className="dark pill"
          onClick={() => {
            setOpen(false);
            contact();
          }}
        >
          Let’s talk <ArrowUpRight />
        </button>
        <button
          className="menu"
          ref={menu}
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}

function Location() {
  const time = () =>
    new Date().toLocaleTimeString("en-GB", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
    });
  const [value, setValue] = useState(time);
  useEffect(() => {
    const timer = setInterval(() => setValue(time()), 10000);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="location mono">
      <MapPin size={16} /> Jakarta, Indonesia <b>/</b> {value} WIB
    </div>
  );
}

function Work() {
  const [filter, setFilter] = useState("All");
  const [expanded, setExpanded] = useState(false);
  const [project, select] = useState(projects[0]);
  const dialog = useRef(null);
  const items = projects.filter(
    (p) => filter === "All" || p.category === filter,
  );
  return (
    <section id="projects">
      <div className="heading">
        <h2>
          Selected work<span>.</span>
        </h2>
        <div className="filters">
          {["All", "Enterprise", "Independent"].map((f) => (
            <button
              key={f}
              aria-pressed={filter === f}
              onClick={() => {
                setFilter(f);
                setExpanded(false);
              }}
            >
              {f}
            </button>
          ))}
        </div>
      </div>
      <div className="grid">
        {items.slice(0, expanded ? items.length : 4).map((p) => (
          <button
            key={p.name}
            className="project"
            onClick={() => {
              select(p);
              dialog.current.showModal();
            }}
          >
            <div
              className={"art art" + (projects.indexOf(p) % 4)}
              aria-hidden="true"
            >
              {Array.from({ length: 13 }, (_, i) => (
                <i key={i} style={{ "--i": i }} />
              ))}
              <strong>{p.name.split(" ")[0]}</strong>
            </div>
            <div className="projectTitle">
              <h3>{p.name}</h3>
              <ArrowUpRight />
            </div>
            <div className="mono">
              {p.type} / {p.category}
            </div>
            <p>{p.summary}</p>
          </button>
        ))}
      </div>
      {items.length > 4 && (
        <button
          className="pill outline more"
          onClick={() => {
            if (expanded) document.getElementById("projects").scrollIntoView();
            setExpanded(!expanded);
          }}
        >
          {expanded ? "Show fewer" : "Show all " + items.length + " projects"}
          {expanded ? <ArrowUp /> : <Plus />}
        </button>
      )}
      <dialog ref={dialog} aria-labelledby="project-title">
        <button
          className="close"
          aria-label="Close"
          onClick={() => dialog.current.close()}
        >
          <X />
        </button>
        <div className="mono">
          {project.category} / {project.type}
        </div>
        <h2 id="project-title">{project.name}</h2>
        <p>{project.detail}</p>
        <div className="tags">
          {project.stack.map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
        {project.repo && (
          <a className="pill dark" href={github + "/" + project.repo}>
            View on GitHub <ArrowUpRight />
          </a>
        )}
      </dialog>
    </section>
  );
}

function Background() {
  return (
    <>
      <section id="experience">
        <h2>
          Experience<span>.</span>
        </h2>
        {roles.map(([date, role, company, description]) => (
          <article key={role}>
            <div className="mono">{date}</div>
            <div>
              <h3>{role}</h3>
              <strong>{company}</strong>
            </div>
            <p>{description}</p>
          </article>
        ))}
      </section>
      <section id="about">
        <div>
          <h2>
            About me<span>.</span>
          </h2>
          <img src="/profile.jpg" loading="lazy" alt="Adam Juliansyah" />
          <p>
            I’m a Jakarta-based developer at PT Astra Otoparts Tbk. I started in
            IT operations, where I learned to trace issues from a user’s screen
            to the services behind it. Today I build those services and the
            tools people use to work with them.
          </p>
          <h3>Telkom University</h3>
          <p>Bachelor of Informatics (S.Kom.) · 2014–2020</p>
        </div>
        <div>
          <h3 id="skills">Skills & tools</h3>
          {skills.map(([title, tools]) => (
            <div key={title}>
              <strong>{title}</strong>
              <p>{tools}</p>
            </div>
          ))}
          <details>
            <summary>Certifications (5)</summary>
            {certificates.map((cert, i) => (
              <p key={cert}>
                {cert}
                <br />
                <small>
                  {i === 4 ? "CODE.ID · 2022" : "Dicoding Indonesia · 2026"}
                </small>
              </p>
            ))}
          </details>
        </div>
      </section>
    </>
  );
}

export default function App() {
  const contact = useRef(null),
    cv = useRef(null);
  const talk = () => contact.current.showModal();
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".intro > *", {
        opacity: 0,
        y: 16,
        stagger: 0.065,
        duration: 0.55,
        ease: "power2.out",
        clearProps: "all",
      });
    });
    return () => media.revert();
  }, []);
  return (
    <>
      <a className="skip" href="#title">
        Skip to content
      </a>
      <Header contact={talk} />
      <main className="wrap">
        <section id="home">
          <div className="intro">
            <Location />
            <h1 id="title" tabIndex="-1">
              Adam
              <br />
              Juliansyah<span>.</span>
            </h1>
            <div className="role">Full-Stack Software Engineer</div>
            <p>
              I build web and mobile apps, backend systems, and automation tools
              at Astra Otoparts.
            </p>
            <div className="actions">
              <a href="#projects" className="pill orange">
                View projects <ArrowDown />
              </a>
              <button
                className="pill outline"
                onClick={() => cv.current.showModal()}
              >
                Download CV <Download />
              </button>
            </div>
          </div>
          <Robot />
        </section>
        <Work />
        <Background />
      </main>
      <footer id="contact">
        <div className="wrap">
          <button onClick={talk}>
            Let’s talk <ArrowUpRight />
          </button>
          <div>
            <a href={"mailto:" + email}>{email}</a>
            <a href={github}>GitHub ↗</a>
            <a href="https://www.linkedin.com/in/adamjuliansyah">LinkedIn ↗</a>
            <a href="#home">Back to top ↑</a>
          </div>
        </div>
      </footer>
      <dialog ref={cv} aria-labelledby="cv-title">
        <button
          className="close"
          aria-label="Close"
          onClick={() => cv.current.close()}
        >
          <X />
        </button>
        <h2 id="cv-title">Download CV</h2>
        <a
          className="cv"
          href="/resume_adam-juliansyah.pdf"
          download="Adam_Juliansyah_CV_English.pdf"
        >
          English · PDF <Download />
        </a>
        <a
          className="cv"
          href="/CV_adam-juliansyah.pdf"
          download="Adam_Juliansyah_CV_Indonesia.pdf"
        >
          Bahasa Indonesia · PDF <Download />
        </a>
      </dialog>
      <ContactModal dialog={contact} />
    </>
  );
}
