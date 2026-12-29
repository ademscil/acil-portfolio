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
  Pause,
  Play,
  ArrowRight,
  Box,
  MapPin,
} from "lucide-react";
import { projects, roles, skills, certificates } from "./data/profile";
import Services from "./components/Services";
import { animate, stagger } from "animejs";
import Landscape from "./components/Landscape";
import Questions from "./components/Questions";
import Robot from "./components/Robot";
import ContactModal from "./components/ContactModal";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

const localTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Jakarta",
  hour: "2-digit",
  minute: "2-digit",
});

function Portrait() {
  const [clock, setClock] = useState(() => localTime.format());
  useEffect(() => {
    const tick = setInterval(() => setClock(localTime.format()), 1000);
    return () => clearInterval(tick);
  }, []);
  return (
    <figure className="portrait">
      <img src="/profile.jpg" width="400" height="400" loading="lazy" alt="Adam Juliansyah" />
      <figcaption>
        <strong>Adam <i>Juliansyah</i></strong>
        <span className="portrait-meta">
          <MapPin aria-hidden="true" /> Jakarta, ID
          <time dateTime={clock}>{clock} WIB</time>
        </span>
      </figcaption>
    </figure>
  );
}

const links = ["Home", "Projects", "Services", "Experience", "About"];
const github = "https://github.com/ademscil";
const email = "adamjuliansyahcv@gmail.com";

function Header({ contact, paused, setPaused }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("Home");
  const [scrolled, setScrolled] = useState(false);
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
      setScrolled(window.scrollY > 40);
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
      className={scrolled || open ? "solid" : ""}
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
        <a className="brand" href="#top" onClick={() => setOpen(false)}>
          <img src="/favicon.svg" alt="" /> Adam Juliansyah
        </a>
        <nav id="navigation" ref={navigation} className={open ? "open" : ""}>
          {links.map((label) => (
            <a
              key={label}
              href={label === "Home" ? "#top" : "#" + label.toLowerCase()}
              onClick={() => setOpen(false)}
              aria-current={active === label ? "location" : undefined}
            >
              {label === "Projects" ? "Work" : label}
            </a>
          ))}
        </nav>
        <button
          className="motion-toggle"
          aria-label={paused ? "Play motion" : "Pause motion"}
          title={paused ? "Play motion" : "Pause motion"}
          onClick={() => setPaused(!paused)}
        >
          {paused ? <Play /> : <Pause />}
        </button>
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

function Work({ talk, paused }) {
  const [filter, setFilter] = useState("All");
  const [expanded, setExpanded] = useState(false);
  const [project, select] = useState(projects[0]);
  const dialog = useRef(null);
  const gallery = useRef(null);
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    const wrapper = gallery.current;
    const rows = [...wrapper.querySelectorAll(".project")];
    let frame;
    function update() {
      const guide = window.innerHeight * 0.44;
      const index = rows.findLastIndex(
        (row) => row.getBoundingClientRect().top <= guide,
      );
      setCurrent(Math.max(0, index));
    }
    function schedule() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const animation =
      !paused &&
      window.matchMedia("(prefers-reduced-motion: no-preference)").matches
        ? animate(expanded ? rows.slice(4) : rows, {
            opacity: [0, 1],
            x: [20, 0],
            delay: stagger(55),
            duration: 430,
            ease: "outCubic",
          })
        : null;
    return () => {
      animation?.revert();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [expanded, filter, paused]);
  const items = projects.filter(
    (p) => filter === "All" || p.category === filter,
  );
  const visible = expanded ? items : items.slice(0, 4);
  return (
    <section id="projects" className="chapter wrap">
      <div className="heading">
        <div className="kicker">01 &nbsp; / &nbsp; Portfolio</div>
        <h2>
          Selected <i>work</i>
        </h2>
        <div className="filters">
          {["All", "Enterprise", "Independent"].map((f) => (
            <button
              key={f}
              aria-pressed={filter === f}
              onClick={() => {
                if (
                  document.getElementById("projects").getBoundingClientRect()
                    .top < 0
                )
                  document
                    .getElementById("projects")
                    .scrollIntoView({ behavior: "instant" });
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
        <div className="tracker" aria-label="Jump to project">
          {visible.map((p, i) => (
            <button
              key={p.name}
              aria-label={"Jump to " + p.name}
              aria-current={current === i ? "step" : undefined}
              title={p.name}
              onClick={() => {
                const row = gallery.current.querySelectorAll(".project")[i];
                row.focus({ preventScroll: true });
                row.scrollIntoView({ block: "center" });
              }}
            />
          ))}
        </div>
      </div>
      <div className="collection">
        <div ref={gallery} key={filter}>
          {visible.map((p, i) => (
            <div
              className={"entry" + (current === i ? " reading" : "")}
              key={p.name}
            >
              <button
                className="project"
                aria-haspopup="dialog"
                onClick={() => {
                  select(p);
                  dialog.current.showModal();
                }}
              >
                <span className="work-meta">
                  <span>{String(i + 1).padStart(2, "0")}</span> {p.category}{" "}
                  <em /> {p.type}
                </span>
                <span className="work-name">{p.name}</span>
                <span className="work-summary">{p.summary}</span>
                <span className="tools">
                  {p.stack.slice(0, 3).join("   /   ")}
                </span>
                <span className="open-case">
                  <ArrowUpRight />
                </span>
              </button>
            </div>
          ))}
        </div>
        {items.length > 4 && (
          <button
            className="pill outline more"
            aria-expanded={expanded}
            onClick={() => {
              if (expanded)
                document.getElementById("projects").scrollIntoView();
              setExpanded(!expanded);
            }}
          >
            {expanded
              ? "Show fewer"
              : "Show " + (items.length - 4) + " more projects"}
            {expanded ? <ArrowUp /> : <Plus />}
          </button>
        )}
      </div>
      <dialog className="case" ref={dialog} aria-labelledby="project-title">
        <div className="case-copy">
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

function Background({ cv }) {
  const toy = useRef(null);
  const [demo, setDemo] = useState(false);
  const clock = useRef(0);
  return (
    <>
      <section id="experience" className="chapter wrap">
        <div className="kicker">03 &nbsp; / &nbsp; Career</div>
        <h2>
          Work <i>experience</i>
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
      <section id="about" className="chapter wrap">
        <Portrait />
        <div className="bio">
          <div className="kicker">04 &nbsp; / &nbsp; About</div>
          <h2>
            Hi, I’m <i>Adam.</i>
          </h2>
          <p>
            I’m a full-stack software engineer at PT Astra Otoparts Tbk. Before
            I built software, I helped people troubleshoot it. That’s still
            where I start each project, by asking what gets in the way of
            someone finishing their work.
          </p>
          <p>
            I studied Informatics at Telkom University and graduated in 2020.
            Today I work across web, Android, backend services and test
            automation.
          </p>
          <div className="bio-actions">
            <button
              className="pill outline resume"
              onClick={() => cv.current.showModal()}
            >
              <Download /> Download CV
            </button>
            <button
              className="demo-link"
              onClick={() => {
                setDemo(true);
                toy.current.showModal();
              }}
            >
              <Box /> 3D playground
            </button>
            <a className="demo-link" href="/vanta/" target="_blank" rel="noopener noreferrer">
              Vanta Rift by ThreeUI <ArrowUpRight />
            </a>
          </div>
          <dialog
            className="toy"
            ref={toy}
            aria-label="Interactive robot"
            onClose={() => setDemo(false)}
          >
            <button
              className="close"
              aria-label="Close"
              onClick={() => toy.current.close()}
            >
              <X />
            </button>
            {demo && <Robot clock={clock} />}
          </dialog>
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
  const [paused, setPaused] = useState(
    () => !window.matchMedia("(prefers-reduced-motion: no-preference)").matches,
  );
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const change = (e) => setPaused(e.matches);
    query.addEventListener?.("change", change);
    return () => query.removeEventListener?.("change", change);
  }, []);
  const contact = useRef(null),
    cv = useRef(null);
  useEffect(() => {
    if (paused || !window.ResizeObserver) return;
    const wheel = new Lenis({
      autoRaf: true,
      lerp: 0.125,
      stopInertiaOnNavigate: true,
      prevent: (node) => node.tagName === "DIALOG",
    });
    const sync = () => {
      if (document.querySelector("dialog[open]")) wheel.stop();
      else wheel.start();
    };
    const observer = new MutationObserver(sync);
    observer.observe(document.body, { subtree: true, attributeFilter: ["open"] });
    sync();
    return () => {
      observer.disconnect();
      wheel.destroy();
    };
  }, [paused]);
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
      tl.from(".bar,.hero-copy .kicker", { opacity: 0, y: -12, duration: 0.52 })
        .from(
          ".headline b",
          { yPercent: 108, rotation: 3, stagger: 0.095, duration: 0.85 },
          0.05,
        )
        .from(
          ".hero-copy p,.actions,.hero-base",
          { y: 18, opacity: 0, stagger: 0.065, duration: 0.58 },
          0.36,
        );
    });
    return () => media.revert();
  }, []);
  return (
    <>
      <a className="skip" href="#title">
        Skip to content
      </a>
      <Landscape paused={paused} />
      <Header contact={talk} paused={paused} setPaused={setPaused} />
      <main id="top">
        <section id="home" className="wrap">
          <div className="hero-copy">
            <div className="kicker">
              <span className="signal" /> Jakarta, Indonesia
            </div>
            <h1 className="headline" id="title" tabIndex="-1">
              <span>
                <b>Full-stack</b>
              </span>
              <span>
                <b>
                  <i>Developer.</i>
                </b>
              </span>
            </h1>
            <p>
              I’m Adam Juliansyah, a software engineer at Astra Otoparts. I
              build web and mobile apps that turn manual work into simple,
              repeatable steps.
            </p>
            <div className="actions">
              <button className="pill primary" onClick={talk}>
                Start a project <ArrowUpRight />
              </button>
              <a href="#projects" className="text-link">
                View work <ArrowDown />
              </a>
            </div>
          </div>
          <div className="hero-base">
            <a href="#projects" className="scroll-hint">
              <span />
              Scroll to explore
            </a>
            <div className="scenes">
              <span>
                01 <em>/ 07</em>
              </span>{" "}
              In orbit
              <a href="#projects" aria-label="Next scene, satellite">
                <ArrowRight />
              </a>
            </div>
          </div>
        </section>
        <Work talk={talk} paused={paused} />
        <Services talk={talk} />
        <Background cv={cv} />
        <Questions />
      </main>
      <footer id="contact">
        <div className="wrap">
          <div className="kicker">07 / 07 &nbsp; Jakarta</div>
          <h2>
            What should <br />
            <i>we build?</i>
          </h2>
          <button className="pill primary" onClick={talk}>
            Start a project <ArrowUpRight />
          </button>
          <div>
            <span className="email">
              <a href={"mailto:" + email}>{email}</a>
              <CopyEmail />
            </span>
            <a href={github}>GitHub ↗</a>
            <a href="https://www.linkedin.com/in/adamjuliansyah">LinkedIn ↗</a>
            <a href="#top">Back to top ↑</a>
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
