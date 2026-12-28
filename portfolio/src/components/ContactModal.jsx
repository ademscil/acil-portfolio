import { useState } from "react";

// Web3Forms - Free contact form API (250 submissions/month)
// Get your access key at: https://web3forms.com/
const WEB3FORMS_ACCESS_KEY =
  import.meta.env.VITE_WEB3FORMS_ACCESS_KEY ||
  "750730ac-5594-467a-bd84-a3a1db9a9ace";

export default function ContactModal({ dialog }) {
  const [formData, setFormData] = useState({
    from_name: "",
    from_email: "",
    message: "",
  });
  const [status, setStatus] = useState("idle"); // idle, sending, success, error

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("sending");

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          name: formData.from_name,
          email: formData.from_email,
          message: formData.message,
          subject: `Portfolio Contact: ${formData.from_name}`,
          from_name: "Portfolio Website",
        }),
      });

      if (!response.ok) {
        throw new Error(`Server returned status: ${response.status}`);
      }

      const result = await response.json();
      if (result.success) {
        setStatus("success");
        setFormData({ from_name: "", from_email: "", message: "" });
        setTimeout(() => {
          setStatus("idle");
          dialog.current.close();
        }, 2500);
      } else {
        throw new Error(result.message);
      }
    } catch (error) {
      console.error("Form Error:", error);
      setStatus("error");
      setTimeout(() => setStatus("idle"), 3000);
    }
  };

  return (
    <dialog ref={dialog} aria-labelledby="message-title">
      <button
        className="close"
        aria-label="Close"
        onClick={() => dialog.current.close()}
      >
        ×
      </button>
      <h2 id="message-title">Let's talk.</h2>
      <form onSubmit={handleSubmit}>
        <label>
          Name
          <input
            autoComplete="name"
            required
            name="from_name"
            value={formData.from_name}
            onChange={handleChange}
          />
        </label>
        <label>
          Email
          <input
            autoComplete="email"
            type="email"
            required
            name="from_email"
            value={formData.from_email}
            onChange={handleChange}
          />
        </label>
        <label>
          Message
          <textarea
            required
            rows="4"
            name="message"
            value={formData.message}
            onChange={handleChange}
          />
        </label>
        <button
          className="pill dark"
          disabled={status === "sending" || status === "success"}
        >
          {status === "sending" ? "Sending…" : "Send message"}
        </button>
        <p role="status">
          {status === "success"
            ? "Message sent. Thank you!"
            : status === "error"
              ? "Couldn’t send. Please email adamjuliansyahcv@gmail.com."
              : ""}
        </p>
      </form>
    </dialog>
  );
}
