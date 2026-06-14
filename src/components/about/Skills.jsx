import React from "react";
import { motion } from "framer-motion";
import skills from "../../data/skills";

const group = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04 } },
};
const chip = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
};

function Skills() {
  return (
    <div className="skills">
      <h3 className="skills-title">
        Skills &amp; <span className="gradient-text">toolkit</span>
      </h3>

      <div className="skills-groups">
        {skills.map((g) => (
          <div className="skill-group" key={g.group}>
            <span className="skill-group-label">{g.group}</span>
            <motion.ul
              className="skill-chips"
              variants={group}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.2 }}
            >
              {g.items.map((s) => (
                <motion.li key={s.name} className="skill-chip" variants={chip}>
                  {s.icon && <i className={s.icon} aria-hidden="true" />}
                  <span>{s.name}</span>
                </motion.li>
              ))}
            </motion.ul>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Skills;
