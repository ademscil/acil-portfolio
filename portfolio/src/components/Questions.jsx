const answers = [
  [
    "What can you build for my business?",
    "I build customer websites, internal dashboards, Android apps and integrations. For example, an event team can use a single application for registration, approvals and check-in.",
  ],
  [
    "Can you work on an existing app?",
    "Yes. Tell me what your team uses today and where it breaks down. We can start with a specific feature, an integration or a recurring issue.",
  ],
  [
    "What should I include in my brief?",
    "Describe who will use the product, one task they need to complete and your target date. A short example is enough to start.",
  ],
  [
    "How do we decide on cost and timing?",
    "Scope depends on the number of workflows, connected systems and supported devices. We can separate the essentials for a first release from features that can wait.",
  ],
  [
    "Can I see your enterprise source code?",
    "I can discuss my role, design decisions and the general workflow. Internal code and company data stay private. Public repositories are linked in selected project details.",
  ],
  [
    "How do I get in touch?",
    "Use Start a project or email me directly at adamjuliansyahcv@gmail.com. Please leave passwords and confidential files out of the initial message.",
  ],
];
export default function Questions() {
  return (
    <section id="questions" className="chapter wrap">
      <div>
        <div className="kicker">05 &nbsp; / &nbsp; FAQ</div>
        <h2>
          Before we <i>start</i>
        </h2>
      </div>
      <div>
        {answers.map(([q, a]) => (
          <details key={q} name="faq">
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
