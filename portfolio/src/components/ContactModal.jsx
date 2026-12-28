import { useState } from "react";
import {
  X,
  Check,
  AlertCircle,
  LoaderCircle,
  Send,
  Mail,
  ArrowUpRight,
} from "lucide-react";

const key =
  import.meta.env.VITE_WEB3FORMS_ACCESS_KEY ||
  "750730ac-5594-467a-bd84-a3a1db9a9ace";
const email = "adamjuliansyahcv@gmail.com";

export default function ContactModal({ dialog, service }) {
  const [status, setStatus] = useState("idle");
  const [errors, setErrors] = useState({});
  const sending = status === "sending";

  async function submit(event) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const fields = form.elements;
    const data = Object.fromEntries(new FormData(form));
    const invalid = {};
    if (!data.from_name.trim()) invalid.from_name = "Enter your name.";
    if (!fields.from_email.validity.valid)
      invalid.from_email = "Enter a valid email so I can reply.";
    if (!data.message.trim())
      invalid.message = "Tell me a little about your project.";
    setErrors(invalid);
    const first = Object.keys(invalid)[0];
    if (first) {
      fields[first].focus();
      return;
    }
    setStatus("sending");
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(18000),
        body: JSON.stringify({
          access_key: key,
          name: data.from_name,
          email: data.from_email,
          message: data.message,
          subject: `Portfolio Contact ${service}: ${data.from_name}`,
          from_name: "Portfolio Website",
        }),
      });
      if (!response.ok || !(await response.json()).success) throw new Error();
      form.reset();
      setStatus(dialog.current.open ? "success" : "idle");
    } catch {
      setStatus("error");
    }
  }

  return (
    <dialog
      className="contact-panel"
      ref={dialog}
      aria-labelledby="message-title"
      onClose={() => {
        if (status !== "sending") setStatus("idle");
        setErrors({});
      }}
    >
      <button
        className="close"
        aria-label="Close"
        onClick={() => dialog.current.close()}
      >
        <X />
      </button>
      <div className="eyebrow">
        <Mail /> Project inquiry
      </div>
      <h2 id="message-title">
        {status === "success" ? "Thank you!" : "Let’s talk."}
      </h2>
      {service && <p className="topic">{service}</p>}
      <div role="status" aria-live="polite">
        {status === "success" && (
          <div className="notice success">
            <Check />
            <div>
              <strong>Message sent</strong>
              <p>I’ll reply to the email you provided.</p>
            </div>
          </div>
        )}
        {sending && (
          <div className="notice">
            <LoaderCircle className="spin" />
            Sending your inquiry…
          </div>
        )}
      </div>
      {status === "success" ? (
        <button className="pill primary" onClick={() => dialog.current.close()}>
          Done <Check />
        </button>
      ) : (
        <form
          noValidate
          onSubmit={submit}
          onInput={(e) => {
            const name = e.target.name;
            if (errors[name]) setErrors({ ...errors, [name]: undefined });
            if (status === "error") setStatus("idle");
          }}
        >
          <fieldset disabled={sending}>
            {["from_name", "from_email", "message"].map((name, i) => {
              const props = {
                name,
                required: true,
                "aria-invalid": !!errors[name],
                "aria-describedby": errors[name] ? name + "-error" : undefined,
              };
              return (
                <label key={name}>
                  {["Name", "Email", "Project details"][i]}
                  {i === 2 ? (
                    <textarea
                      {...props}
                      rows="4"
                      placeholder="What do you need, and when do you need it?"
                    />
                  ) : (
                    <input
                      {...props}
                      type={i ? "email" : "text"}
                      autoComplete={i ? "email" : "name"}
                      placeholder={i ? "you@company.com" : "Your name"}
                    />
                  )}
                  {errors[name] && (
                    <small id={name + "-error"}>{errors[name]}</small>
                  )}
                </label>
              );
            })}
          </fieldset>
          {status === "error" && (
            <div role="alert" className="notice error">
              <AlertCircle />
              <div>
                <strong>Delivery not confirmed</strong>
                <p>
                  Your draft is still here. Retry or{" "}
                  <a href={"mailto:" + email}>
                    email me <ArrowUpRight size={14} />
                  </a>
                  .
                </p>
              </div>
            </div>
          )}
          <button className="pill primary" disabled={sending}>
            {sending
              ? "Sending…"
              : status === "error"
                ? "Try again"
                : "Send inquiry"}{" "}
            <Send />
          </button>
        </form>
      )}
    </dialog>
  );
}
