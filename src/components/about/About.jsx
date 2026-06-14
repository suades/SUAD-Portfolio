import React from "react";
import { motion } from "framer-motion";
import Section from "../layout/Section";
import Skills from "./Skills";
import "./about.css";

const reveal = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

const stats = [
  { value: "5+", label: "years building" },
  { value: "7,000+", label: "app users" },
  { value: "150", label: "countries" },
];

function About() {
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
            I'm <strong>Shlok Desai</strong>, an Honors Computer Science student at the
            University of Maryland (B.S., May 2026) with a minor in Business Analytics. I've
            been shipping software since 2020, when I built and launched{" "}
            <strong>Venting Diary</strong> — a mental-health app now used by{" "}
            <strong>7,000+ people across 150 countries</strong>. Watching real users depend on
            something I built is what pulled me toward the part of engineering I care about
            most: making systems <strong>fast, reliable, and able to scale</strong>.
          </p>
          <p>
            Since then I've gone deep on the <strong>backend and systems layer</strong> —
            distributed data pipelines, multithreaded processing, and ML infrastructure. I'm
            drawn to the hard problems underneath the surface: shaving milliseconds off a
            request, parallelizing a job that used to take hours, squeezing more throughput out
            of the same hardware. Lately that's meant low-level performance work (a MapReduce
            engine in C, PCIe optimization) and building practical <strong>AI agents</strong>.
          </p>
          <p className="about-personal">
            Outside of code I box 🥊, run pickup basketball 🏀 and soccer ⚽ on campus, and
            follow the Warriors, Barça, and 49ers a little too closely. Let's build something.
          </p>

          <ul className="about-stats">
            {stats.map((s) => (
              <li key={s.label} className="about-stat">
                <span className="about-stat-value gradient-text">{s.value}</span>
                <span className="about-stat-label">{s.label}</span>
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div
          className="about-photo"
          variants={reveal}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.3 }}
        >
          <div className="about-photo-frame">
            <img src="/profilepic2.jpg" alt="Shlok Desai" loading="lazy" />
          </div>
        </motion.div>
      </div>

      <Skills />
    </Section>
  );
}

export default About;
