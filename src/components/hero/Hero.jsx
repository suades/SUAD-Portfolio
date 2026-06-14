import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FiArrowRight, FiArrowDown } from "react-icons/fi";
import NameMorph from "./NameMorph";
import socials from "../../data/socials";
import "./hero.css";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

function Hero() {
  const reduce = useReducedMotion();
  const go = (id) => (e) => {
    e.preventDefault();
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  return (
    <section id="home" className="hero">
      <motion.div
        className="hero-inner container"
        variants={container}
        initial="hidden"
        animate="show"
      >
        <motion.span className="eyebrow" variants={item}>
          Hi, I'm
        </motion.span>

        <motion.h1 className="hero-name gradient-text" variants={item}>
          <NameMorph />
        </motion.h1>

        <motion.p className="hero-tagline" variants={item}>
          Software engineer focused on the <strong>backend, systems, and scale</strong> —
          building things that stay fast as they grow.
        </motion.p>

        <motion.div className="hero-cta" variants={item}>
          <a href="#projects" onClick={go("projects")} className="btn btn--primary">
            View work <FiArrowRight />
          </a>
          <a href="#resume" onClick={go("resume")} className="btn btn--ghost">
            Résumé
          </a>
        </motion.div>

        <motion.ul className="hero-socials" variants={item}>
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

      <a href="#about" onClick={go("about")} className="hero-scroll" aria-label="Scroll to about">
        <motion.span
          animate={reduce ? {} : { y: [0, 8, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        >
          <FiArrowDown />
        </motion.span>
      </a>
    </section>
  );
}

export default Hero;
