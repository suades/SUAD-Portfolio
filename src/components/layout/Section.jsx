import React from "react";
import { motion } from "framer-motion";
import "./layout.css";

/**
 * Section wrapper: anchored (#id), accessible landmark, with a scroll-reveal
 * heading block (eyebrow + title). Children render below the heading.
 */
function Section({ id, eyebrow, title, children, className = "", headingAlign = "center" }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`section ${className}`}>
      <div className="container">
        {(eyebrow || title) && (
          <motion.div
            className={`section-head section-head--${headingAlign}`}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            {eyebrow && <span className="eyebrow">{eyebrow}</span>}
            {title && (
              <h2 id={`${id}-title`} className="section-title">
                {title}
              </h2>
            )}
          </motion.div>
        )}
        {children}
      </div>
    </section>
  );
}

export default Section;
