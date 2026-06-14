import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FiArrowRight, FiArrowDown } from "react-icons/fi";
import NameMorph from "./NameMorph";
import socials from "../../data/socials";
import "./hero.css";

const EASE = [0.22, 1, 0.36, 1];
const PLAYED_KEY = "suad-intro-played";

const revealContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.14, delayChildren: 0.05 } },
};
const revealItem = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

function readPlayed() {
  try {
    return localStorage.getItem(PLAYED_KEY) === "1";
  } catch (e) {
    return false;
  }
}

function Hero() {
  const reduce = useReducedMotion();
  const [played] = useState(readPlayed);
  const instant = played || reduce;
  const [introDone, setIntroDone] = useState(instant);

  const handleDone = () => {
    setIntroDone(true);
    try {
      localStorage.setItem(PLAYED_KEY, "1");
    } catch (e) {
      /* ignore */
    }
  };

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
          initial={instant ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          Hi, I'm
        </motion.span>

        <h1 className="hero-name gradient-text">
          <NameMorph skip={played} onDone={handleDone} />
        </h1>

        <motion.div
          className="hero-reveal"
          variants={revealContainer}
          initial={instant ? false : "hidden"}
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
