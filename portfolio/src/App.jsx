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
  Files,
  FileText,
  Copy,
  Check,
  Mail,
  Plus,
} from "lucide-react";
import { projects, roles, skills, certificates } from "./data/profile";
import Services from "./components/Services";
import Preview from "./components/Preview";
import "./motion.css";
import Robot from "./components/Robot";
import ContactModal from "./components/ContactModal";

const links = ["Home", "Services", "Projects", "Experience", "About"];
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
      <div className="progress" aria-hidden="true" />
      <div className="wrap bar">
        <a className="brand" href="#home" onClick={() => setOpen(false)}>
          <img src="/favicon.svg" alt="" /> Adam Juliansyah
        </a>
        <nav id="navigation" ref={navigation} className={open ? "open" : ""}>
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
          aria-controls="navigation"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}

function tiltPreview(event) {
  if (
    event.pointerType !== "mouse" ||
    !matchMedia("(prefers-reduced-motion: no-preference)").matches
  )
    return;
  const card = event.currentTarget;
  const rect = card.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width,
    y = (event.clientY - rect.top) / rect.height;
  const art = card.querySelector(".art");
  art.style.setProperty("--glint", x * 100 + "% " + y * 100 + "%");
  gsap.to(art, {
    rotationY: (x - 0.5) * 19,
    rotationX: (0.5 - y) * 16,
    transformPerspective: 900,
    duration: 0.35,
    overwrite: true,
  });
}
function resetPreview(event) {
  const art = event.currentTarget.querySelector(".art");
  gsap.to(art, {
    rotationX: 0,
    rotationY: 0,
    duration: 0.5,
    overwrite: true,
    clearProps: "transform",
  });
}

function Work({ talk }) {
  const [filter, setFilter] = useState("All");
  const [expanded, setExpanded] = useState(false);
  const [project, select] = useState(projects[0]);
  const dialog = useRef(null);
  const gallery = useRef(null);
  useGSAP(
    () => {
      if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches)
        return;
      gsap.from(
        gallery.current.querySelectorAll(".projectTitle,.project .art"),
        {
          y: 22,
          opacity: 0,
          stagger: 0.025,
          duration: 0.42,
          ease: "power2.out",
          clearProps: "opacity,transform",
        },
      );
    },
    { dependencies: [filter, expanded], revertOnUpdate: true },
  );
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
              <sup>
                {f === "All"
                  ? projects.length
                  : projects.filter((p) => p.category === f).length}
              </sup>
            </button>
          ))}
        </div>
      </div>
      <div ref={gallery} className="grid">
        {items.slice(0, expanded ? items.length : 4).map((p) => (
          <button
            key={p.name}
            className="project"
            onPointerMove={tiltPreview}
            onPointerLeave={resetPreview}
            onClick={() => {
              select(p);
              dialog.current.showModal();
            }}
          >
            <Preview project={p} />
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
      <dialog className="case" ref={dialog} aria-labelledby="project-title">
        <Preview project={project} />
        <div className="case-copy">
          {project.repo !== "rubik-solver" && (
            <small className="sample-label">Interface concept</small>
          )}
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
          <button
            className="pill primary"
            onClick={() => {
              dialog.current.close();
              talk("Something like " + project.name);
            }}
          >
            Build something similar <ArrowUpRight />
          </button>
          {project.repo && (
            <a className="pill dark" href={github + "/" + project.repo}>
              View on GitHub <ArrowUpRight />
            </a>
          )}
        </div>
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

function CopyEmail() {
  const [state, setState] = useState("");
  useEffect(() => {
    if (!state) return;
    const timer = setTimeout(() => setState(""), 3700);
    return () => clearTimeout(timer);
  }, [state]);
  return (
    <span className="copy-wrap">
      <button
        aria-label="Copy email address"
        className="copy"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(email);
            setState("Email copied");
          } catch {
            setState("Select the email address to copy it.");
          }
        }}
      >
        {state === "Email copied" ? <Check /> : <Copy />}
      </button>
      <span role="status">
        {state && (
          <span className="toast">
            <Mail />
            {state}
          </span>
        )}
      </span>
    </span>
  );
}

export default function App() {
  const contact = useRef(null),
    cv = useRef(null);
  const [service, setService] = useState("");
  const [download, setDownload] = useState("");
  const talk = (topic = "") => {
    setService(typeof topic === "string" ? topic : "");
    contact.current.showModal();
  };
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({
        defaults: { ease: "power3.out", clearProps: "opacity,transform" },
      });
      tl.from(".bar > *", { opacity: 0, y: -16, stagger: 0.07, duration: 0.6 })
        .from(
          ".headline b",
          {
            opacity: 0,
            yPercent: 110,
            rotationX: -65,
            stagger: 0.06,
            duration: 0.88,
          },
          0.1,
        )
        .from(
          ".stage",
          {
            y: 95,
            rotation: 18,
            scale: 0.5,
            opacity: 0,
            duration: 1.35,
            ease: "back.out(1.22)",
          },
          0.23,
        )
        .from(
          ".greeting,.pitch,.actions,.resume,figcaption",
          { opacity: 0, y: 25, stagger: 0.085, duration: 0.62 },
          0.55,
        );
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
          <div className="sky" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <div className="greeting">
            <span>
              <img src="/profile.jpg" alt="" width="42" height="42" />
            </span>
            Hi, I’m Adam Juliansyah <span aria-hidden="true">👋</span>
          </div>
          <h1
            className="headline"
            id="title"
            tabIndex="-1"
            aria-label="Full-stack developer"
          >
            {["FULL", "STACK"].map((word) => (
              <span key={word} aria-hidden="true">
                {[...word].map((letter, i) => (
                  <b key={i}>{letter}</b>
                ))}
              </span>
            ))}
          </h1>
          <Robot />
          <div className="pitch">
            <strong>Full-stack developer</strong>
            <p>
              I build websites, mobile apps and automation tools for businesses.
            </p>
          </div>
          <div className="conversion">
            <div className="actions">
              <button className="pill primary" onClick={talk}>
                Start a project <ArrowUpRight />
              </button>
              <a href="#projects" className="pill outline">
                View work <ArrowDown />
              </a>
            </div>
            <button className="resume" onClick={() => cv.current.showModal()}>
              <Download size={16} /> Download CV
            </button>
          </div>
        </section>
        <Services talk={talk} />
        <Work talk={talk} />
        <Background />
      </main>
      <footer id="contact">
        <div className="wrap">
          <p>Have a project in mind?</p>
          <button className="footer-talk" onClick={talk}>
            Let’s talk <ArrowUpRight />
          </button>
          <div>
            <span className="email">
              <a href={"mailto:" + email}>{email}</a>
              <CopyEmail />
            </span>
            <a href={github}>GitHub ↗</a>
            <a href="https://www.linkedin.com/in/adamjuliansyah">LinkedIn ↗</a>
            <a href="#home">Back to top ↑</a>
          </div>
        </div>
      </footer>
      <dialog
        ref={cv}
        aria-labelledby="cv-title"
        onClose={() => setDownload("")}
      >
        <button
          className="close"
          aria-label="Close"
          onClick={() => cv.current.close()}
        >
          <X />
        </button>
        <div className="eyebrow">
          <Files /> Résumé
        </div>
        <h2 id="cv-title">Download CV</h2>
        <p>Choose your language.</p>
        <a
          className="cv"
          href="/resume_adam-juliansyah.pdf"
          download="Adam_Juliansyah_CV_English.pdf"
          onClick={() => setDownload("English")}
        >
          <FileText />
          <span>
            English<small>PDF · 2 pages</small>
          </span>
          <Download />
        </a>
        <a
          className="cv"
          href="/CV_adam-juliansyah.pdf"
          download="Adam_Juliansyah_CV_Indonesia.pdf"
          onClick={() => setDownload("Bahasa Indonesia")}
        >
          <FileText />
          <span>
            Bahasa Indonesia<small>PDF · 2 pages</small>
          </span>
          <Download />
        </a>
        <div role="status">
          {download && (
            <div key={download} className="notice download">
              <Download size={18} /> {download} PDF requested. Check your
              downloads.
            </div>
          )}
        </div>
      </dialog>
      <ContactModal dialog={contact} service={service} />
    </>
  );
}
