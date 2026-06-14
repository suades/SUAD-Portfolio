import React, { useState } from "react";
import { motion } from "framer-motion";
import Section from "../layout/Section";
import Skills from "./Skills";
import socials from "../../data/socials";
import "./about.css";

const reveal = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

function About() {
  const [showSocials, setShowSocials] = useState(false);

  return (
    <Section id="about" eyebrow="About" title="About me">
      <div className="about-grid">
        <motion.div
          className="about-bio"
          variants={reveal}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.3 }}
        >
          <p>
            I graduated from the University of Maryland with a B.S. in{" "}
            <strong>Computer Science (Honors)</strong> and a minor in Business Analytics. I've
            been building and shipping software since 2020 — it started with{" "}
            <strong>Venting Diary</strong>, a mental-health app I wrote that's now used by{" "}
            <strong>7,000+ people across 150 countries</strong>.
          </p>
          <p>
            What I love is the work beneath the surface — designing{" "}
            <strong>data pipelines</strong> that stay fast as they grow, training and deploying{" "}
            <strong>machine-learning models</strong>, wiring up <strong>LLM-powered agents</strong>,
            and squeezing every millisecond out of <strong>low-level, high-performance code</strong>.
            I'm happiest taking something slow, manual, or unreliable and turning it into
            something fast, automated, and built to scale.
          </p>
          <p className="about-personal">
            Outside of code I box 🥊, run pickup basketball 🏀 and soccer ⚽, and follow the
            Warriors, Barça, and 49ers a little too closely. Let's build something.
          </p>
        </motion.div>

        <motion.div
          className="about-photo"
          variants={reveal}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.3 }}
        >
          <div className={`about-photo-frame ${showSocials ? "is-revealed" : ""}`}>
            <img src="/profilepic2.jpg" alt="Shlok Desai" loading="lazy" />
            <button
              type="button"
              className="about-photo-toggle"
              aria-label="Show social links"
              aria-expanded={showSocials}
              onClick={() => setShowSocials((v) => !v)}
            />
            <div className="about-photo-overlay">
              <span className="about-photo-overlay-label">Find me on</span>
              <div className="about-photo-socials">
                {socials.map(({ label, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target={href.startsWith("http") ? "_blank" : undefined}
                    rel="noreferrer"
                    aria-label={label}
                    className="about-photo-social"
                  >
                    <Icon />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <Skills />
    </Section>
  );
}

export default About;
