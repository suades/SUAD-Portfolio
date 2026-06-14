import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FiArrowRight, FiArrowDown } from "react-icons/fi";
import NameMorph from "./NameMorph";
import socials from "../../data/socials";
import "./hero.css";

const EASE = [0.22, 1, 0.36, 1];

const revealContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.14, delayChildren: 0.05 } },
};
const revealItem = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

function Hero() {
  const reduce = useReducedMotion();
  // The intro plays once per page load (mount). Scrolling never remounts the
  // hero, so it won't replay while scrolling; a fresh load/new tab plays it again.
  const [introDone, setIntroDone] = useState(reduce);

  const handleDone = () => setIntroDone(true);

  const go = (id) => (e) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  return (
    <section id="home" className="hero">
      <div className="hero-inner container">
        <motion.span
          className="eyebrow"
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          Hi, I'm
        </motion.span>

        <h1 className="hero-name gradient-text">
          <NameMorph onDone={handleDone} />
        </h1>

        <motion.div
          className="hero-reveal"
          variants={revealContainer}
          initial={reduce ? false : "hidden"}
          animate={introDone ? "show" : "hidden"}
        >
          <motion.div className="hero-cta" variants={revealItem}>
            <a href="#projects" onClick={go("projects")} className="btn btn--primary">
              View work <FiArrowRight />
            </a>
            <a href="#resume" onClick={go("resume")} className="btn btn--ghost">
              Resume
            </a>
          </motion.div>

          <motion.ul className="hero-socials" variants={revealItem}>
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
          </motion.ul>
        </motion.div>
      </div>

      <a
        href="#about"
        onClick={go("about")}
        className={`hero-scroll ${introDone ? "is-visible" : ""}`}
        aria-label="Scroll to about"
      >
        <FiArrowDown />
      </a>
    </section>
  );
}

export default Hero;
