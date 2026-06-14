import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiSend, FiMail } from "react-icons/fi";
import Section from "../layout/Section";
import socials from "../../data/socials";
import "./contact.css";

const encode = (data) =>
  Object.keys(data)
    .map((k) => encodeURIComponent(k) + "=" + encodeURIComponent(data[k]))
    .join("&");

function Contact() {
  const [status, setStatus] = useState("idle"); // idle | sending | success | error
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setStatus("sending");
    const botField = e.target["bot-field"].value;
    try {
      const res = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: encode({ "form-name": "contact", "bot-field": botField, ...form }),
      });
      if (!res.ok) throw new Error("Bad response");
      setStatus("success");
      setForm({ name: "", email: "", message: "" });
    } catch (err) {
      setStatus("error");
    }
  };

  return (
    <Section id="contact" eyebrow="Contact" title="Get in touch">
      <p className="section-lead">
        Have a role, a project, or just want to talk shop? Drop me a line — I read everything.
      </p>

      <div className="contact-wrap">
        <form
          name="contact"
          method="POST"
          data-netlify="true"
          netlify-honeypot="bot-field"
          onSubmit={onSubmit}
          className="contact-form"
        >
          <input type="hidden" name="form-name" defaultValue="contact" />
          <p className="hidden-field" aria-hidden="true">
            <label>
              Don't fill this out if you're human: <input name="bot-field" tabIndex={-1} />
            </label>
          </p>

          <div className="field">
            <label htmlFor="cf-name">Name</label>
            <input
              id="cf-name"
              name="name"
              type="text"
              required
              value={form.name}
              onChange={onChange}
              autoComplete="name"
              placeholder="Your name"
            />
          </div>

          <div className="field">
            <label htmlFor="cf-email">Email</label>
            <input
              id="cf-email"
              name="email"
              type="email"
              required
              value={form.email}
              onChange={onChange}
              autoComplete="email"
              spellCheck="false"
              autoCapitalize="off"
              inputMode="email"
              placeholder="you@example.com"
            />
          </div>

          <div className="field">
            <label htmlFor="cf-message">Message</label>
            <textarea
              id="cf-message"
              name="message"
              rows={5}
              required
              value={form.message}
              onChange={onChange}
              placeholder="What's on your mind?"
            />
          </div>

          <button
            type="submit"
            className="btn btn--primary contact-submit"
            disabled={status === "sending"}
          >
            <FiSend /> {status === "sending" ? "Sending…" : "Send message"}
          </button>

          <div className="contact-status" aria-live="polite">
            <AnimatePresence mode="wait">
              {status === "success" && (
                <motion.p
                  key="ok"
                  className="contact-note is-success"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  Thanks — your message is on its way. I'll get back to you soon.
                </motion.p>
              )}
              {status === "error" && (
                <motion.p
                  key="err"
                  className="contact-note is-error"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  Something went wrong — please email me directly at shlokd@umd.edu.
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </form>

        <aside className="contact-aside">
          <a href="mailto:shlokd@umd.edu" className="contact-email">
            <FiMail /> shlokd@umd.edu
          </a>
          <p className="contact-aside-text">
            Prefer another channel? I'm most responsive on LinkedIn.
          </p>
          <ul className="contact-socials">
            {socials.map(({ label, href, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel="noreferrer"
                  aria-label={label}
                  className="hero-social"
                >
                  <Icon />
                </a>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </Section>
  );
}

export default Contact;
