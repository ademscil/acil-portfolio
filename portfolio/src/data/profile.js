export const projects = [
  {
    name: "Eventurer",
    category: "Enterprise",
    type: "Events & surveys",
    summary:
      "From form design and approvals to QR check-in, surveys and live raffles.",
    detail:
      "I build the forms, approval flows and attendance tools that organizers use before and during an event. Behind the interface, I develop REST endpoints, model the data in SQL Server and maintain tests for role-based access.",
    stack: ["Next.js", "TypeScript", "Express", "SQL Server"],
  },
  {
    name: "SIM-RT",
    category: "Independent",
    type: "Community platform",
    summary:
      "A shared workspace for neighborhood administrators and residents on web and Android.",
    detail:
      "I connected a React admin dashboard and a Capacitor mobile app to the same Fastify service. Row-level policies restrict which records each resident can see. Transaction histories make changes to financial records traceable.",
    stack: ["React", "Fastify", "Capacitor", "PostgreSQL"],
  },
  {
    name: "AOPDF",
    category: "Enterprise",
    type: "Document tools",
    summary:
      "A private PDF workspace for editing, organizing and reviewing documents.",
    detail:
      "The editor lets staff place text and signature markers directly on a page. A review flow routes documents to reviewers in sequence, keeping document processing inside the organization.",
    stack: ["PDF", "TypeScript", "Document workflows"],
  },
  {
    name: "Rubik 5×5",
    category: "Independent",
    type: "Interactive 3D",
    summary:
      "A 3D puzzle guide with step-by-step playback and an editable cube layout.",
    detail:
      "A move timeline connects notation to individual layer rotations. Learners can inspect the cube from any angle, set up a position in a flat editor and replay a sequence one turn at a time.",
    stack: ["Three.js", "3D visualization"],
    repo: "rubik-solver",
  },
  {
    name: "Aspira SATSET",
    category: "Enterprise",
    type: "Loyalty program",
    summary:
      "Admin tools for reviewing mechanic submissions and scoring community content.",
    detail:
      "I develop the review interface and integrate it with ASP.NET Core services so administrators can assess submissions and manage reward workflows.",
    stack: ["Next.js", "React", "ASP.NET Core", "SQL Server"],
  },
  {
    name: "WedInvite",
    category: "Independent",
    type: "Invitation SaaS",
    summary:
      "Digital invitations, guest lists, RSVPs and gifting for multiple couples.",
    detail:
      "I built the guest and RSVP flows around separate wedding accounts. I also manage schema migrations with Prisma and use end-to-end tests to check the invitation experience.",
    stack: ["Next.js", "Prisma", "PostgreSQL", "Docker"],
  },
  {
    name: "Astraotoshop",
    category: "Enterprise",
    type: "B2B commerce",
    summary:
      "Application support and development across ordering, payments and ERP integration.",
    detail:
      "I investigated production issues across the storefront and supporting services, checked SAP data synchronization and helped validate releases for business users.",
    stack: ["SAP ERP", "SQL Server", "IIS"],
  },
  {
    name: "Photobooth",
    category: "Independent",
    type: "Browser application",
    summary:
      "An event photo studio with live filters, custom frames and timed sessions.",
    detail:
      "Guests choose a layout and capture photos in the browser. Organizers can position photo slots in a custom template and offer sessions through vouchers or QRIS payments.",
    stack: ["Web camera", "Canvas", "Midtrans"],
    repo: "photobooth",
  },
  {
    name: "B2B Automation",
    category: "Enterprise",
    type: "Test engineering",
    summary:
      "Repeatable web and Android checks for product search, login and shopping carts.",
    detail:
      "I automated recurring browser scenarios with Puppeteer and built Android test flows with Java, TestNG and Appium to reduce manual checks before releases.",
    stack: ["Appium", "TestNG", "Java", "Puppeteer"],
  },
  {
    name: "Dishub Trayek",
    category: "Independent",
    type: "Android prototype",
    summary: "A transit map with offline route search and stop information.",
    detail:
      "I mapped routes and stops with GeoJSON and built a native Android prototype so passengers can look up transit options with limited connectivity.",
    stack: ["Android", "Kotlin", "GeoJSON"],
  },
  {
    name: "PortalMasjid",
    category: "Independent",
    type: "Community finance",
    summary: "Donation records and financial reports for mosque committees.",
    detail:
      "I separated public information from committee tools so administrators can record donations and prepare reports while keeping editing permissions restricted.",
    stack: ["Next.js", "Prisma", "TypeScript", "Tailwind CSS"],
  },
  {
    name: "Doorprize",
    category: "Enterprise",
    type: "Live events",
    summary:
      "An interactive prize draw for live events with multiple displays.",
    detail:
      "The draw combines randomized selections with animated reveals and synchronized sound for an audience watching on a separate screen.",
    stack: ["JavaScript", "Canvas", "Node.js"],
    repo: "doorprize-app",
  },
  {
    name: "Babar Agenda",
    category: "Independent",
    type: "Public information",
    summary: "An agenda site for the West Bangka district prosecutor’s office.",
    detail:
      "A static site makes event information and schedules available to visitors without requiring a client-side application to load.",
    stack: ["Astro", "TypeScript", "Tailwind CSS"],
    repo: "kejaksaan-babar-agenda",
  },
];

export const roles = [
  [
    "Jan 2026 — Present",
    "Software Developer",
    "PT Astra Otoparts Tbk",
    "I develop Eventurer and Aspira SATSET, design APIs and automate web and Android testing.",
  ],
  [
    "Jan 2023 — Jan 2026",
    "IT Digital · Application Support",
    "PT Astra Otoparts Tbk",
    "Maintained B2B and B2C applications, investigated incidents and supported SAP integrations, payments and release validation.",
  ],
  [
    "Jun 2020 — Jan 2023",
    "Information Technology Staff",
    "CV Arycons",
    "Managed networks, backups, user accounts and CAD/GIS tools for construction and agricultural survey teams.",
  ],
  [
    "2019 — 2020",
    "DevOps Intern",
    "Pasaryoo App",
    "Monitored backend services, analyzed logs and documented staging deployments in Pangkalpinang.",
  ],
];

export const skills = [
  ["Web & mobile", "TypeScript, JavaScript, React, Next.js, Kotlin, Java"],
  ["Backend", "Node.js, Express, Fastify, C#, ASP.NET Core, PHP"],
  ["Data & access", "SQL Server, PostgreSQL, Prisma, LDAP, RBAC"],
  [
    "Tests & operations",
    "Appium, Puppeteer, Playwright, Vitest, Docker, IIS, UiPath",
  ],
];
export const certificates = [
  "Spec-Driven Development dengan Kiro",
  "Belajar Dasar Cloud dan Gen AI di AWS",
  "Belajar Machine Learning untuk Pemula",
  "Memulai Pemrograman dengan Python",
  "Fullstack Node Js Bootcamp",
];
